// Six category cards — sliced from the design team's original
// "Icon Sains - Website" strip (one card per category, art + label + arrow
// baked in). One image per category, so no artwork repeats.
export const SCIENCE_CATEGORY_CARDS = [
  { id: 'alam-semesta', label: 'Mengenal Alam Semesta', src: '/assets/ilmu/alam-semesta.png' },
  { id: 'tubuh-manusia', label: 'Tubuh Manusia dan Kesehatan', src: '/assets/ilmu/tubuh-manusia.png' },
  { id: 'hewan', label: 'Dunia Hewan dan Tumbuhan', src: '/assets/ilmu/hewan.png' },
  { id: 'teknologi', label: 'Teknologi dan Penemuan', src: '/assets/ilmu/teknologi.png' },
  { id: 'bumi', label: 'Bumi dan Lingkungannya', src: '/assets/ilmu/bumi.png' },
  { id: 'eksperimen', label: 'Eksperimen dan Sains', src: '/assets/ilmu/eksperimen.png' },
].map((c) => ({ ...c, width: 360, height: 533 }))
