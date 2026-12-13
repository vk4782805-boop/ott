/**
 * Configuration for the dynamic OTT content form. Every category shares the
 * same base fields; only the "Category details" tab changes, driven by the
 * field lists below. Keys map to `Title.metadata` on the backend.
 */

export const CONTENT_TYPES = [
  { value: 'MOVIE', label: 'Movie', short: 'Movies', icon: '🎬', series: false },
  { value: 'SERIES', label: 'Web Series', short: 'Web Series', icon: '📺', series: true },
  { value: 'TV_SHOW', label: 'TV Show', short: 'TV Shows', icon: '🛋️', series: true },
  { value: 'SPORTS', label: 'Sports', short: 'Sports', icon: '🏆', series: false },
  { value: 'WILDLIFE', label: 'Wildlife & Nature', short: 'Wildlife', icon: '🦋', series: false },
  { value: 'KIDS', label: "Kids' Content", short: 'Kids', icon: '🧸', series: true },
]

export const CONTENT_TYPE_MAP = Object.fromEntries(CONTENT_TYPES.map((t) => [t.value, t]))

/** Series-like content gets a seasons/episodes editor. Sports can add episodes too. */
export const SERIES_LIKE = new Set(['SERIES', 'TV_SHOW', 'KIDS'])

export function isSeriesContent(contentType) {
  return SERIES_LIKE.has(contentType)
}

export const GENRES = [
  'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime',
  'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Kids',
  'Music', 'Mystery', 'Nature', 'Romance', 'Sci-Fi', 'Sport', 'Thriller',
  'War', 'Wildlife',
]

/** Genres the backend adds automatically for specific content types. */
export const FORCED_GENRES = {
  SPORTS: 'Sport',
  WILDLIFE: 'Wildlife',
  KIDS: 'Kids',
}

export const LANGUAGES = [
  'English', 'Hindi', 'Tamil', 'Telugu', 'Malayalam', 'Kannada', 'Marathi',
  'Bengali', 'Gujarati', 'Punjabi', 'Urdu', 'Spanish', 'French', 'German',
  'Japanese', 'Korean', 'Mandarin', 'Arabic', 'Portuguese', 'Russian',
]

export const AGE_RESTRICTIONS = ['All Ages', '7+', '13+', '16+', '18+']

export const CERTIFICATIONS = ['U', 'U/A 7+', 'U/A 13+', 'U/A 16+', 'A', 'S', 'Not Rated']

export const ADVISORIES = [
  'Violence', 'Strong Language', 'Adult Content', 'Horror', 'Substance Use',
  'Nudity', 'Sensitive Themes',
]

export const SUBSCRIPTION_PLANS = ['Mobile', 'Basic', 'Standard', 'Premium', 'VIP', 'Sports Add-on']

export const SPORT_CATEGORIES = [
  'Cricket', 'Football', 'Tennis', 'Kabaddi', 'Hockey', 'Basketball',
  'Badminton', 'Boxing', 'Motorsport', 'Athletics', 'Wrestling', 'Golf',
  'Rugby', 'Baseball', 'Volleyball', 'Other',
]

export const COUNTRIES = [
  'India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'Japan',
  'South Korea', 'France', 'Germany', 'Spain', 'Italy', 'Brazil', 'China',
  'UAE', 'Singapore', 'New Zealand', 'South Africa', 'Other',
]

export const MOTIFS = ['rings', 'rays', 'grid', 'waves', 'orbs', 'prism', 'eclipse', 'noir', 'dunes', 'circuit']

export const UPLOAD_RULES = {
  image: {
    label: 'image',
    ext: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'],
    accept: 'image/jpeg,image/png,image/webp,image/gif,image/avif',
    maxMB: 15,
  },
  video: {
    label: 'video',
    ext: ['mp4', 'webm', 'mov', 'm4v', 'ogv'],
    accept: 'video/mp4,video/webm,video/quicktime,video/x-m4v,video/ogg',
    maxMB: 2048,
  },
  subtitle: {
    label: 'subtitle',
    ext: ['srt', 'vtt'],
    accept: '.srt,.vtt',
    maxMB: 2,
  },
  audio: {
    label: 'audio track',
    ext: ['mp3', 'm4a', 'aac', 'wav', 'ogg'],
    accept: 'audio/mpeg,audio/mp4,audio/aac,audio/wav,audio/ogg',
    maxMB: 120,
  },
}

/**
 * Category-specific fields. `type` controls the input widget:
 * text | number | date | url | textarea | select | tags | toggle
 */
export const CATEGORY_FIELDS = {
  MOVIE: [
    { key: 'movieDuration', label: 'Movie Duration (minutes)', type: 'number', placeholder: '120' },
    { key: 'imdbRating', label: 'IMDb Rating (optional)', type: 'number', placeholder: '7.8', step: '0.1' },
    { key: 'cinematicReleaseDate', label: 'Cinematic Release Date', type: 'date' },
    { key: 'releaseType', label: 'Theatrical / OTT Release', type: 'select', options: ['Theatrical', 'OTT', 'Both'] },
    { key: 'movieCollection', label: 'Movie Collection (optional)', type: 'text', placeholder: 'e.g. ₹250 Cr worldwide' },
    { key: 'movieFormat', label: 'Movie Format', type: 'select', options: ['2D', '3D', 'IMAX', '4DX', 'Dolby Cinema', 'Standard'] },
    { key: 'intervalInfo', label: 'Interval Information (optional)', type: 'text', placeholder: 'e.g. interval after 1h 10m' },
  ],
  SERIES: [
    { key: 'totalSeasons', label: 'Total Seasons', type: 'number', placeholder: '2' },
    { key: 'totalEpisodes', label: 'Total Episodes', type: 'number', placeholder: '16' },
    { key: 'seriesStatus', label: 'Series Status', type: 'select', options: ['Upcoming', 'Ongoing', 'Completed'] },
    { key: 'showRunner', label: 'Show Runner', type: 'text', placeholder: 'Creator / show runner' },
  ],
  TV_SHOW: [
    { key: 'totalSeasons', label: 'Total Seasons', type: 'number', placeholder: '3' },
    { key: 'totalEpisodes', label: 'Total Episodes', type: 'number', placeholder: '24' },
    { key: 'tvChannel', label: 'Original Network / Channel', type: 'text', placeholder: 'e.g. Zineflix TV' },
    { key: 'seriesStatus', label: 'Show Status', type: 'select', options: ['Upcoming', 'Ongoing', 'Completed'] },
  ],
  SPORTS: [
    { key: 'sportCategory', label: 'Sport Category', type: 'select', options: SPORT_CATEGORIES },
    { key: 'tournamentName', label: 'Tournament Name', type: 'text', placeholder: 'e.g. ICC World Cup 2026' },
    { key: 'teamNames', label: 'Team Names', type: 'tags', placeholder: 'India, Australia' },
    { key: 'matchTitle', label: 'Match Title', type: 'text', placeholder: 'Final · India vs Australia' },
    { key: 'matchDate', label: 'Match Date', type: 'date' },
    { key: 'matchDuration', label: 'Match Duration (minutes)', type: 'number', placeholder: '240' },
    { key: 'scorecard', label: 'Scorecard (optional)', type: 'textarea', placeholder: 'India 302/5 (50) · Australia 288 all out (48.2)' },
    { key: 'matchHighlights', label: 'Match Highlights URL', type: 'url', placeholder: 'https://…/highlights.mp4' },
  ],
  WILDLIFE: [
    { key: 'animalSpecies', label: 'Animal / Species Name', type: 'text', placeholder: 'e.g. Bengal Tiger' },
    { key: 'wildlifeCategory', label: 'Wildlife Category', type: 'select', options: ['Mammals', 'Birds', 'Marine Life', 'Reptiles', 'Insects', 'Nature & Landscapes', 'Ecosystems'] },
    { key: 'habitat', label: 'Habitat', type: 'text', placeholder: 'e.g. Sundarbans mangrove forest' },
    { key: 'location', label: 'Location', type: 'text', placeholder: 'Country / region' },
    { key: 'scientificName', label: 'Scientific Name', type: 'text', placeholder: 'Panthera tigris tigris' },
    { key: 'natureTags', label: 'Nature / Wildlife Tags', type: 'tags', placeholder: 'Big cats, Conservation, Rainforest' },
  ],
  KIDS: [
    { key: 'characterNames', label: 'Character Names', type: 'tags', placeholder: 'Milo, Luna, Pip' },
    { key: 'learningAgeGroup', label: 'Learning Age Group', type: 'select', options: ['0–3 years', '3–5 years', '5–8 years', '8–12 years', 'All ages'] },
    { key: 'childFriendly', label: 'Child-Friendly Content', type: 'toggle', hint: 'Confirm this title is safe for children.' },
  ],
}

export function fieldsFor(contentType) {
  return CATEGORY_FIELDS[contentType] ?? []
}

/** Split "Action, Drama, Thriller" into a clean array. */
export function splitList(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean)
  return String(value ?? '')
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function uniqueList(values) {
  return [...new Set(values.filter(Boolean))]
}

export function numOr(value, fallback) {
  if (value === '' || value === null || value === undefined) return fallback
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function slugify(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}
