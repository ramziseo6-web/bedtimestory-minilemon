const today = new Date().toISOString().slice(0, 10)

export const initialAdminData = {
  users: [
    { id: 1001, name: 'Alya Putri', email: 'alya@example.test', role: 'Pengguna', registered: '2026-02-14', status: 'Aktif', points: 240, storiesRead: 12, videosWatched: 8, badges: ['Pembaca Hebat', 'Si Penasaran'] },
    { id: 1002, name: 'Bima Pratama', email: 'bima@example.test', role: 'Pengguna', registered: '2026-03-02', status: 'Aktif', points: 180, storiesRead: 9, videosWatched: 11, badges: ['Fokus'] },
    { id: 1003, name: 'Nadia Safitri', email: 'nadia@example.test', role: 'Editor', registered: '2026-03-18', status: 'Aktif', points: 0, storiesRead: 0, videosWatched: 0, badges: [] },
    { id: 1004, name: 'Raka Wijaya', email: 'raka@example.test', role: 'Pengguna', registered: '2026-04-04', status: 'Nonaktif', points: 65, storiesRead: 3, videosWatched: 2, badges: ['Berani Mencoba'] },
    { id: 1005, name: 'Siti Azzahra', email: 'siti@example.test', role: 'Pengguna', registered: '2026-04-21', status: 'Aktif', points: 315, storiesRead: 18, videosWatched: 14, badges: ['Peduli Alam', 'Kreatif'] },
    { id: 1006, name: 'Dio Ramadhan', email: 'dio@example.test', role: 'Pengguna', registered: '2026-05-09', status: 'Aktif', points: 95, storiesRead: 5, videosWatched: 4, badges: ['Fokus'] },
    { id: 1007, name: 'Maya Lestari', email: 'maya@example.test', role: 'Editor', registered: '2026-05-22', status: 'Aktif', points: 0, storiesRead: 0, videosWatched: 0, badges: [] },
    { id: 1008, name: 'Fajar Nugraha', email: 'fajar@example.test', role: 'Pengguna', registered: '2026-06-11', status: 'Aktif', points: 130, storiesRead: 7, videosWatched: 6, badges: ['Pemecah Masalah'] },
    { id: 1009, name: 'Luna Maharani', email: 'luna@example.test', role: 'Pengguna', registered: '2026-06-28', status: 'Aktif', points: 205, storiesRead: 10, videosWatched: 9, badges: ['Disiplin'] },
  ],
  stories: [
    { id: 's-1', title: 'Tetangga yang Lapar', slug: 'tetangga-yang-lapar', description: 'Kisah tentang kepedulian kepada sesama.', thumbnail: '/assets/asset%20asli/visual%20teaser%20card/bedtime%20-%20website.png', category: 'Cerita', ageRange: '6-10 tahun', value: 'Peduli', episodes: [{ number: 1, title: 'Pertemuan di Senja Hari', description: 'Awal pertemuan yang mengubah segalanya.', thumbnail: '', videoUrl: '', duration: '06:00', status: 'Terbit' }, { number: 2, title: 'Berbagi dengan Ikhlas', description: 'Belajar berbagi dengan tetangga.', thumbnail: '', videoUrl: '', duration: '05:40', status: 'Draf' }], status: 'Terbit', updated: '2026-07-12' },
    { id: 's-2', title: 'Kisah Nabi Yunus AS', slug: 'kisah-nabi-yunus-as', description: 'Kisah kesabaran dan doa Nabi Yunus.', thumbnail: '/assets/asset%20asli/visual%20teaser%20card/bedtime%20-%20website.png', category: 'Cerita', ageRange: '6-10 tahun', value: 'Sabar', episodes: [{ number: 1, title: 'Perjalanan Nabi Yunus', description: 'Perjalanan penuh pelajaran.', thumbnail: '', videoUrl: '', duration: '07:00', status: 'Terbit' }], status: 'Terbit', updated: '2026-07-09' },
    { id: 's-3', title: 'Semut dan Belalang', slug: 'semut-dan-belalang', description: 'Cerita tentang tekun dan bijaksana.', thumbnail: '/assets/asset%20asli/visual%20teaser%20card/bedtime%20-%20website.png', category: 'Cerita', ageRange: '5-9 tahun', value: 'Rajin', episodes: [], status: 'Draf', updated: '2026-07-04' },
  ],
  videos: [
    { id: 'v-1', title: 'Menjelajahi Tata Surya', slug: 'menjelajahi-tata-surya', description: 'Mengenal planet-planet di tata surya.', thumbnail: '/assets/video/thumbs/tata-surya.jpg', category: 'Alam Semesta', duration: '06:24', videoUrl: '', ageRange: '6-10 tahun', status: 'Terbit', published: '2026-06-20' },
    { id: 'v-2', title: 'Ayo Mengenal Tubuh Kita!', slug: 'ayo-mengenal-tubuh-kita', description: 'Petualangan mengenal tubuh manusia.', thumbnail: '/assets/video/thumbs/tubuh-kita.jpg', category: 'Tubuh Manusia', duration: '07:15', videoUrl: '', ageRange: '6-10 tahun', status: 'Terbit', published: '2026-06-14' },
    { id: 'v-3', title: 'Penyu, Sahabat Laut Kita', slug: 'penyu-sahabat-laut-kita', description: 'Kenali penyu dan habitat lautnya.', thumbnail: '/assets/video/thumbs/penyu.jpg', category: 'Hewan', duration: '05:40', videoUrl: '', ageRange: '5-9 tahun', status: 'Draf', published: '' },
  ],
  articles: [
    { id: 'a-1', title: 'Kenapa Lebah Bisa Terbang?', slug: 'kenapa-lebah-bisa-terbang', description: 'Mengenal cara lebah terbang dan perannya.', content: 'Lebah adalah penyerbuk yang penting. Gerakan sayapnya membantu lebah bergerak lincah saat mencari bunga.', thumbnail: '/assets/ilmu/hewan.png', category: 'Hewan', author: 'Tim MiniLemon', status: 'Terbit', updated: '2026-07-10' },
    { id: 'a-2', title: 'Bagaimana Gunung Meletus?', slug: 'bagaimana-gunung-meletus', description: 'Kenali proses gunung api dengan aman.', content: 'Jauh di bawah permukaan bumi terdapat batuan cair. Tekanan yang terkumpul dapat mendorong material keluar melalui gunung api.', thumbnail: '/assets/ilmu/bumi.png', category: 'Bumi', author: 'Tim MiniLemon', status: 'Draf', updated: '2026-07-08' },
  ],
  quizzes: [
    { id: 'q-1', title: 'Petualangan Tata Surya', description: 'Uji pengetahuanmu tentang planet.', category: 'Alam Semesta', ageRange: '7-10 tahun', thumbnail: '/assets/ilmu/alam-semesta.png', duration: 10, status: 'Terbit', questions: [{ question: 'Planet apakah yang kita tinggali?', options: ['Mars', 'Bumi', 'Venus', 'Jupiter'], answer: 1, explanation: 'Bumi adalah planet tempat kita tinggal.' }] },
    { id: 'q-2', title: 'Sahabat Hewan', description: 'Kenali hewan dan kebiasaannya.', category: 'Hewan', ageRange: '5-8 tahun', thumbnail: '/assets/ilmu/hewan.png', duration: 8, status: 'Draf', questions: [] },
  ],
  categories: [
    { id: 'c-1', name: 'Alam Semesta', slug: 'alam-semesta', description: 'Planet, bintang, dan luar angkasa.', icon: 'Orbit', status: 'Aktif' },
    { id: 'c-2', name: 'Hewan', slug: 'hewan', description: 'Hewan dan habitatnya.', icon: 'PawPrint', status: 'Aktif' },
    { id: 'c-3', name: 'Tubuh Manusia', slug: 'tubuh-manusia', description: 'Tubuh, kesehatan, dan kebiasaan baik.', icon: 'HeartPulse', status: 'Aktif' },
    { id: 'c-4', name: 'Bumi', slug: 'bumi', description: 'Bumi dan gejala alam.', icon: 'Globe2', status: 'Aktif' },
    { id: 'c-5', name: 'Teknologi', slug: 'teknologi', description: 'Teknologi dan penemuan.', icon: 'Cpu', status: 'Aktif' },
    { id: 'c-6', name: 'Lingkungan', slug: 'lingkungan', description: 'Lingkungan dan cara menjaganya.', icon: 'Leaf', status: 'Aktif' },
    { id: 'c-7', name: 'Cerita', slug: 'cerita', description: 'Cerita dan episode MiniLemon.', icon: 'BookOpen', status: 'Aktif' },
    { id: 'c-8', name: 'Video Edukasi', slug: 'video-edukasi', description: 'Video pembelajaran.', icon: 'PlayCircle', status: 'Aktif' },
  ],
  homepage: [
    { id: 'hero', title: 'Hero', visible: true, headline: 'Belajar seru dimulai dari rasa ingin tahu', subtitle: 'Teman belajar si kecil, setiap hari.', description: 'Cerita, sains, dan video edukatif untuk menemani petualangan anak.', cta: 'Mulai Petualangan', background: '/assets/backgrounds/dreamy-bedtime-galaxy.webp' },
    { id: 'stories', title: 'Bedtime Stories', visible: true, itemIds: ['s-1', 's-2'], count: 3 },
    { id: 'science', title: 'Ilmu Pengetahuan', visible: true, itemIds: ['a-1', 'a-2'] },
    { id: 'videos', title: 'Video Pengetahuan', visible: true, featuredId: 'v-1', itemIds: ['v-2', 'v-3'] },
    { id: 'features', title: 'Features / Benefits', visible: true, features: [{ title: 'Belajar sambil bermain', description: 'Materi edukatif dalam pengalaman yang menyenangkan.', icon: 'Sparkles' }, { title: 'Ramah untuk keluarga', description: 'Konten yang dirancang untuk menemani anak.', icon: 'Heart' }] },
  ],
  media: [
    { id: 'm-1', filename: 'tata-surya.jpg', type: 'image/jpeg', size: '248 KB', category: 'Video', url: '/assets/video/thumbs/tata-surya.jpg' },
    { id: 'm-2', filename: 'hewan.png', type: 'image/png', size: '186 KB', category: 'Artikel', url: '/assets/ilmu/hewan.png' },
    { id: 'm-3', filename: 'bedtime-story.png', type: 'image/png', size: '520 KB', category: 'Cerita', url: '/assets/asset%20asli/visual%20teaser%20card/bedtime%20-%20website.png' },
  ],
  settings: {
    name: 'MiniLemon',
    logo: '/assets/asset%20asli/logo/IMG-20260917-WA0013.png',
    description: 'Teman belajar si kecil, setiap hari.',
    email: 'halo@minilemon.id',
    instagram: 'https://instagram.com/',
    youtube: 'https://youtube.com/',
    footer: '© 2026 MiniLemon. Semua hak cipta dilindungi.',
  },
  activity: [
    { id: 'act-1', text: 'Cerita “Tetangga yang Lapar” diperbarui', time: '10 menit lalu', kind: 'Cerita' },
    { id: 'act-2', text: 'Video “Menjelajahi Tata Surya” diterbitkan', time: '2 jam lalu', kind: 'Video' },
    { id: 'act-3', text: 'Artikel “Kenapa Lebah Bisa Terbang?” disunting', time: 'Kemarin', kind: 'Artikel' },
  ],
}

export const simulatedGrowth = [22, 38, 31, 56, 49, 72, 64, 88, 76, 100, 91, 116]

export function newMockId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export { today }
