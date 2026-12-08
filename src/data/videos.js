// Helper pemutar video. Daftar video TIDAK ada di sini: berasal dari tabel `videos` (database)
// lewat GET /api/videos dan dikelola di dashboard admin.

export const VIDEO_QUALITIES = ['144p', '240p', '360p', '480p', '720p', '1080p']

// Urutan kualitas yang dipilih otomatis saat video dibuka.
export const DEFAULT_QUALITY_ORDER = ['480p', '720p', '360p', '1080p', '240p', '144p', 'Auto']

// Kualitas yang punya sumber (URL tidak kosong), berurutan dari terendah.
// 'Auto' = satu URL tunggal dari database (mis. file MP4 di Cloudflare R2) tanpa pilihan resolusi.
export const AUTO_QUALITY = 'Auto'

export const getAvailableQualities = (video) =>
  [...VIDEO_QUALITIES, AUTO_QUALITY].filter((q) => Boolean(video?.sources?.[q]))

export const isVideoAvailable = (video) => getAvailableQualities(video).length > 0

// Bentuk data tabel `videos` (API) -> bentuk kartu & pemutar. URL dari kolom videos.video_url
// (file di Cloudflare R2). 'Auto' = satu URL tanpa pilihan resolusi.
export const mapApiVideo = (video) => ({
  id: `db-${video.id}`,
  title: video.title,
  description: video.description || '',
  duration: video.duration ? `${video.duration} menit` : '',
  category: video.category?.name || 'Video',
  thumbnail: video.thumbnail || '',
  sources: video.video_url ? { [AUTO_QUALITY]: video.video_url } : {},
})
