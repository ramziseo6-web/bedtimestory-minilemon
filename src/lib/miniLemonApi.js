/**
 * MiniLemon API client.
 * Set VITE_API_URL in the frontend .env file, e.g. http://127.0.0.1:8000/api
 * Public GET endpoints work without a token. Admin endpoints require a Bearer token
 * (disimpan di localStorage dengan key `admin_token` setelah login admin).
 */
const API_BASE = (
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8000/api'
).replace(/\/+$/, '');

export const ADMIN_TOKEN_KEY = 'admin_token';
export const ADMIN_USER_KEY = 'admin_user';
export const ADMIN_UNAUTHORIZED_EVENT = 'minilemon:admin-unauthorized';

export const getAdminToken = () => localStorage.getItem(ADMIN_TOKEN_KEY) || '';

// Permintaan GET identik yang sedang berjalan digabung menjadi satu (mis. React StrictMode di `npm run dev`
// menjalankan efek dua kali). Server `php artisan serve` di Windows memproses satu permintaan sekali waktu,
// jadi menghemat permintaan membuat halaman terasa lebih cepat. Hasil tidak di-cache setelah selesai.
const inflightGets = new Map()

function request(path, options = {}) {
  const isGet = !options.method || options.method === 'GET'
  if (!isGet || options.body) return doRequest(path, options)
  const key = `${path}|${options.token || ''}`
  if (inflightGets.has(key)) return inflightGets.get(key)
  const promise = doRequest(path, options).finally(() => inflightGets.delete(key))
  inflightGets.set(key, promise)
  return promise
}

async function doRequest(path, options = {}) {
  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    const error = new Error('Tidak dapat terhubung ke server. Pastikan backend Laravel berjalan (php artisan serve) dan alamat API benar.');
    error.status = 0;
    error.errors = {};
    throw error;
  }

  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const serverFault = response.status >= 500
      ? ' (Galat di server. Rincian ada di backend-api\\storage\\logs\\laravel.log; kirim baris terakhirnya bila perlu.)'
      : ''
    const error = new Error((payload?.message || `API request gagal (${response.status})`) + serverFault)
    error.status = response.status;
    error.errors = payload?.errors || {};
    error.payload = payload;
    // Sesi admin tidak valid / kedaluwarsa: beri tahu dashboard agar kembali ke halaman login.
    if (options.admin && [401, 403].includes(response.status)) {
      window.dispatchEvent(new CustomEvent(ADMIN_UNAUTHORIZED_EVENT, { detail: { status: response.status } }));
    }
    throw error;
  }
  return payload;
}

/** Permintaan admin: token diambil otomatis dari localStorage. */
const adminRequest = (path, options = {}) =>
  request(path, { ...options, token: getAdminToken(), admin: true });

const queryString = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  });
  const result = query.toString();
  return result ? `?${result}` : '';
};

const id = (value) => encodeURIComponent(value);

export const miniLemonApi = {
  baseUrl: API_BASE,
  getCategories: (params = {}) => request(`/categories${queryString(params)}`),
  getHomepageSections: () => request('/homepage-sections'),
  getStories: (params = {}) => request(`/stories${queryString(params)}`),
  getStory: (storyId) => request(`/stories/${id(storyId)}`),
  getEpisodes: (storyId) => request(`/stories/${id(storyId)}/episodes`),
  getEpisode: (episodeId) => request(`/episodes/${id(episodeId)}`),
  getVideos: (params = {}) => request(`/videos${queryString(params)}`),
  getVideo: (videoId) => request(`/videos/${id(videoId)}`),
  getArticles: (params = {}) => request(`/articles${queryString(params)}`),
  getArticle: (articleId) => request(`/articles/${id(articleId)}`),
  getQuiz: () => request('/quiz'),
  login: (email, password) => request('/login', { method: 'POST', body: { email, password } }),
  me: (token) => request('/me', { token }),
  logout: (token) => request('/logout', { method: 'POST', token }),
  createStory: (body, token) => request('/stories', { method: 'POST', body, token }),
  updateStory: (storyId, body, token) => request(`/stories/${id(storyId)}`, { method: 'PUT', body, token }),
  deleteStory: (storyId, token) => request(`/stories/${id(storyId)}`, { method: 'DELETE', token }),
  createEpisode: (storyId, body, token) => request(`/stories/${id(storyId)}/episodes`, { method: 'POST', body, token }),
  updateEpisode: (episodeId, body, token) => request(`/episodes/${id(episodeId)}`, { method: 'PUT', body, token }),
  deleteEpisode: (episodeId, token) => request(`/episodes/${id(episodeId)}`, { method: 'DELETE', token }),
  createVideo: (body, token) => request('/videos', { method: 'POST', body, token }),
  updateVideo: (videoId, body, token) => request(`/videos/${id(videoId)}`, { method: 'PUT', body, token }),
  deleteVideo: (videoId, token) => request(`/videos/${id(videoId)}`, { method: 'DELETE', token }),
};

/**
 * API khusus dashboard admin. Semua memakai token admin dari localStorage.
 * Bentuk respons daftar: { data: [...], meta: { current_page, last_page, total, ... } }.
 */
export const adminApi = {
  stats: () => adminRequest('/admin/stats'),
  homepageSections: () => adminRequest('/admin/homepage-sections'),
  saveHomepageSections: (sections) => adminRequest('/admin/homepage-sections', { method: 'PUT', body: { sections } }),
  system: () => adminRequest('/admin/system'),

  users: (params) => adminRequest(`/admin/users${queryString(params)}`),

  categories: (params) => adminRequest(`/admin/categories${queryString(params)}`),
  createCategory: (body) => adminRequest('/categories', { method: 'POST', body }),
  updateCategory: (categoryId, body) => adminRequest(`/categories/${id(categoryId)}`, { method: 'PUT', body }),
  deleteCategory: (categoryId) => adminRequest(`/categories/${id(categoryId)}`, { method: 'DELETE' }),

  stories: (params) => adminRequest(`/admin/stories${queryString(params)}`),
  createStory: (body) => adminRequest('/stories', { method: 'POST', body }),
  updateStory: (storyId, body) => adminRequest(`/stories/${id(storyId)}`, { method: 'PUT', body }),
  setStoryStatus: (storyId, status) => adminRequest(`/admin/stories/${id(storyId)}/status`, { method: 'PATCH', body: { status } }),
  deleteStory: (storyId) => adminRequest(`/stories/${id(storyId)}`, { method: 'DELETE' }),

  episodes: (storyId, params) => adminRequest(`/admin/stories/${id(storyId)}/episodes${queryString(params)}`),
  episode: (episodeId) => adminRequest(`/admin/episodes/${id(episodeId)}`),
  createEpisode: (storyId, body) => adminRequest(`/stories/${id(storyId)}/episodes`, { method: 'POST', body }),
  updateEpisode: (episodeId, body) => adminRequest(`/episodes/${id(episodeId)}`, { method: 'PUT', body }),
  deleteEpisode: (episodeId) => adminRequest(`/episodes/${id(episodeId)}`, { method: 'DELETE' }),
  reorderEpisodes: (storyId, order) => adminRequest(`/admin/stories/${id(storyId)}/episodes/reorder`, { method: 'PUT', body: { order } }),

  videos: (params) => adminRequest(`/admin/videos${queryString(params)}`),
  createVideo: (body) => adminRequest('/videos', { method: 'POST', body }),
  updateVideo: (videoId, body) => adminRequest(`/videos/${id(videoId)}`, { method: 'PUT', body }),
  setVideoStatus: (videoId, status) => adminRequest(`/admin/videos/${id(videoId)}/status`, { method: 'PATCH', body: { status } }),
  deleteVideo: (videoId) => adminRequest(`/videos/${id(videoId)}`, { method: 'DELETE' }),

  thumbnails: (params) => adminRequest(`/admin/thumbnails${queryString(params)}`),
  setThumbnail: (type, itemId, thumbnail) => adminRequest(`/admin/thumbnails/${id(type)}/${id(itemId)}`, { method: 'PATCH', body: { thumbnail } }),

  articles: (params) => adminRequest(`/admin/articles${queryString(params)}`),
  createArticle: (body) => adminRequest('/admin/articles', { method: 'POST', body }),
  updateArticle: (articleId, body) => adminRequest(`/admin/articles/${id(articleId)}`, { method: 'PUT', body }),
  setArticleStatus: (articleId, status) => adminRequest(`/admin/articles/${id(articleId)}/status`, { method: 'PATCH', body: { status } }),
  deleteArticle: (articleId) => adminRequest(`/admin/articles/${id(articleId)}`, { method: 'DELETE' }),

  quizCategories: (params) => adminRequest(`/admin/quiz-categories${queryString(params)}`),
  createQuizCategory: (body) => adminRequest('/admin/quiz-categories', { method: 'POST', body }),
  updateQuizCategory: (categoryId, body) => adminRequest(`/admin/quiz-categories/${id(categoryId)}`, { method: 'PUT', body }),
  setQuizCategoryStatus: (categoryId, status) => adminRequest(`/admin/quiz-categories/${id(categoryId)}/status`, { method: 'PATCH', body: { status } }),
  deleteQuizCategory: (categoryId) => adminRequest(`/admin/quiz-categories/${id(categoryId)}`, { method: 'DELETE' }),
  quizQuestions: (categoryId, params) => adminRequest(`/admin/quiz-categories/${id(categoryId)}/questions${queryString(params)}`),
  createQuizQuestion: (categoryId, body) => adminRequest(`/admin/quiz-categories/${id(categoryId)}/questions`, { method: 'POST', body }),
  updateQuizQuestion: (questionId, body) => adminRequest(`/admin/quiz-questions/${id(questionId)}`, { method: 'PUT', body }),
  deleteQuizQuestion: (questionId) => adminRequest(`/admin/quiz-questions/${id(questionId)}`, { method: 'DELETE' }),

  presignUpload: (body) => adminRequest('/admin/uploads/presign', { method: 'POST', body }),
};

/**
 * Unggah file LANGSUNG dari browser ke Cloudflare R2 memakai URL bertanda tangan dari backend.
 * File tidak melewati server Laravel. Mengembalikan URL publik file yang berhasil diunggah.
 *
 * @param {File} file
 * @param {'video'|'thumbnail'} kind
 * @param {(percent:number)=>void} [onProgress]
 */
export async function uploadFileToR2(file, kind, onProgress) {
  const presigned = await adminApi.presignUpload({
    kind,
    filename: file.name,
    content_type: file.type,
    size: file.size,
  });
  const { upload_url: uploadUrl, public_url: publicUrl, headers = {} } = presigned.data;

  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', uploadUrl);
    Object.entries(headers).forEach(([name, value]) => xhr.setRequestHeader(name, value));
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
        return;
      }
      reject(new Error(`Unggah ke R2 ditolak (HTTP ${xhr.status}). Periksa izin API token R2 dan pengaturan CORS bucket.`));
    };
    xhr.onerror = () => reject(new Error('Unggah ke R2 gagal. Kemungkinan CORS bucket belum mengizinkan asal (origin) ini, atau koneksi terputus.'));
    xhr.onabort = () => reject(new Error('Unggah dibatalkan.'));
    xhr.send(file);
  });

  return publicUrl;
}
