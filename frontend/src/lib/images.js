/**
 * Artwork for the catalogue. Titles use cinematic Pexels photographs loaded
 * directly from their CDN. Kids titles use cartoon illustrations from Pixabay
 * (see KIDS_ART below) so they read as animated picks.
 */
const TITLE_PHOTOS = {
  'the-last-meridian': 3137890,
  ironclad: 1117132,
  'monsoon-letters': 2873486,
  'neon-district': 3379934,
  'khaki-and-chrome': 274937,
  deepwater: 3894157,
  'solaris-rising': 3379943,
  'the-grand-bazaar': 207691,
  'zero-hour-protocol': 66134,
  'saffron-skies': 7991378,
  'hollow-creek': 3379934,
  'paper-tigers': 3137890,
  velocity: 811034,
  'the-cartographer': 274937,
  'midnight-local': 3379934,
  'atlas-unbound': 1117132,
  'bitter-harvest': 2873486,
  'lunar-motel': 3379943,
  'the-quiet-fleet': 3894157,
  fireline: 3062541,
  cobalt: 3379934,
  'sunday-cricket-club': 7991378,
  'the-glass-house': 3137890,
  'runaway-kite': 7991486,
  'blackwater-bay': 3894157,
  'studio-9': 66134,
  'the-arctic-line': 3894157,
  'gods-of-the-grain': 2873486,
  'pixel-hearts': 7991486,
  'last-train-to-leh': 811034,
  'the-wardens-song': 3379943,
  static: 66134,
  'the-final-whistle': 7991378,
  overtime: 713149,
  'ring-masters': 713149,
  redline: 811034,
  'goal-line': 7991378,
  'court-kings': 713149,
  'the-great-derby': 811034,
  'the-long-off': 13509805,
  'third-period': 13306301,
  'centre-court': 29439343,
  'photo-finish': 15466766,
}

const FALLBACK_PHOTO = 3137890

/**
 * Landscape category art for the "Popular sports" hubs on the Sports page.
 * Kept separate from the poster photography because these tiles are wide.
 */
export const SPORT_IMAGES = {
  cricket: 'https://cdn.pixabay.com/photo/2022/01/31/01/47/cricket-6982628_640.jpg',
  football: 'https://cdn.pixabay.com/photo/2015/09/09/17/18/stadium-931975_640.jpg',
  hockey: 'https://cdn.pixabay.com/photo/2016/07/23/20/11/field-hockey-1537470_640.jpg',
  basketball: 'https://cdn.pixabay.com/photo/2022/04/09/15/10/basketball-7121617_640.jpg',
  tennis: 'https://cdn.pixabay.com/photo/2023/04/17/10/31/tennis-7932066_640.jpg',
  boxing: 'https://cdn.pixabay.com/photo/2012/10/25/23/32/boxing-62867_1280.jpg',
  motorsport: 'https://cdn.pixabay.com/photo/2016/02/19/22/35/ferrari-1211253_1280.jpg',
  'horse-racing': 'https://cdn.pixabay.com/photo/2023/08/24/00/58/horse-8209533_1280.jpg',
}

/**
 * Cartoon artwork for the kids catalogue. Instead of stock photography we use
 * free-to-hotlink vector/illustration images from Pixabay so every kids title
 * reads as an animated/cartoon pick.
 */
const KIDS_ART = {
  'saffron-skies': 'https://cdn.pixabay.com/photo/2017/09/17/08/49/elephants-2757831_1280.png',
  'the-arctic-line': 'https://cdn.pixabay.com/photo/2016/05/30/14/23/detective-1424831_1280.png',
  'the-cartographer': 'https://cdn.pixabay.com/photo/2026/02/23/17/15/mollyroselee-wise-old-owl-10139993_1280.png',
  'the-grand-bazaar': 'https://cdn.pixabay.com/photo/2016/06/13/09/57/meeting-1453895_1280.png',
  'paper-tigers': 'https://cdn.pixabay.com/photo/2013/07/13/12/43/girl-160172_1280.png',
  'sunday-cricket-club': 'https://cdn.pixabay.com/photo/2016/06/15/15/25/loudspeaker-1459128_1280.png',
  'last-train-to-leh': 'https://cdn.pixabay.com/photo/2020/06/26/00/25/summer-5341326_1280.jpg',
  'khaki-and-chrome': 'https://cdn.pixabay.com/photo/2022/06/18/16/55/cute-7270285_1280.png',
  velocity: 'https://cdn.pixabay.com/photo/2017/12/28/12/31/sketch-3045125_1280.jpg',
  'runaway-kite': 'https://cdn.pixabay.com/photo/2019/03/03/08/25/rabbit-4031334_1280.png',
  'pixel-hearts': 'https://cdn.pixabay.com/photo/2023/09/07/14/26/cat-8239223_1280.png',
  'studio-9': 'https://cdn.pixabay.com/photo/2019/05/05/21/42/doodle-4181783_1280.png',
  'lunar-motel': 'https://cdn.pixabay.com/photo/2018/08/31/08/35/toys-3644073_1280.png',
  'the-wardens-song': 'https://cdn.pixabay.com/photo/2018/04/13/11/52/girl-3316342_1280.jpg',
  'goal-line': 'https://cdn.pixabay.com/photo/2026/06/12/15/20/creativecanvasshop-france-10328598_640.png',
  'court-kings': 'https://cdn.pixabay.com/photo/2026/01/26/11/53/basketball-illustration-10088909_640.png',
  'the-great-derby': 'https://cdn.pixabay.com/photo/2026/02/24/16/54/hoggyart-jockey-10141828_640.png',
}

/**
 * Titles that make up the kids catalogue. Their episode stills must stay
 * cartoon-friendly too, so instead of random Picsum frames we draw from a
 * curated set of cartoon illustrations.
 */
const KIDS_SLUGS = new Set(Object.keys(KIDS_ART))

const KIDS_CARTOON_STILLS = [
  ...Object.values(KIDS_ART),
  'https://cdn.pixabay.com/photo/2013/07/13/01/24/bunny-155674_1280.png',
  'https://cdn.pixabay.com/photo/2016/05/12/23/03/lamb-1388937_1280.png',
  'https://cdn.pixabay.com/photo/2022/12/05/05/20/cat-7635983_1280.png',
  'https://cdn.pixabay.com/photo/2016/05/26/13/51/dog-1417208_1280.png',
  'https://cdn.pixabay.com/photo/2023/07/08/13/20/drink-8114520_1280.png',
]

function pexels(id, width, height) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}&h=${height}&fit=crop`
}

function hashString(value) {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0
  }
  return Math.abs(hash)
}

/** Direct Pexels CDN link for any photo id. */
export function photo(id, width = 600, height = 900) {
  return pexels(id, width, height)
}

export function posterImage(slug, width = 600, height = 900) {
  if (KIDS_ART[slug]) return KIDS_ART[slug]
  return pexels(TITLE_PHOTOS[slug] ?? FALLBACK_PHOTO, width, height)
}

export function backdropImage(slug, width = 1280, height = 720) {
  if (KIDS_ART[slug]) return KIDS_ART[slug]
  return pexels(TITLE_PHOTOS[slug] ?? FALLBACK_PHOTO, width, height)
}

/**
 * Artwork resolved from a catalogue title. Admin-created titles can bring their
 * own poster/backdrop URLs; everything else keeps the seeded Pexels/Pixabay art.
 */
export function titlePoster(title, width = 600, height = 900) {
  return title?.posterUrl || posterImage(title?.slug ?? '', width, height)
}

export function titleBackdrop(title, width = 1280, height = 720) {
  return title?.backdropUrl || title?.posterUrl || backdropImage(title?.slug ?? '', width, height)
}

/** Wide banner artwork preferred by the hero / detail header. */
export function titleBanner(title, width = 1600, height = 900) {
  return (
    title?.bannerUrl ||
    title?.landscapeUrl ||
    title?.backdropUrl ||
    title?.posterUrl ||
    backdropImage(title?.slug ?? '', width, height)
  )
}

/** 16:9 thumbnail used in landscape rows and admin previews. */
export function titleLandscape(title, width = 1280, height = 720) {
  return (
    title?.landscapeUrl ||
    title?.backdropUrl ||
    title?.bannerUrl ||
    title?.posterUrl ||
    backdropImage(title?.slug ?? '', width, height)
  )
}

export function titleLogo(title) {
  return title?.logoUrl || null
}

export function episodeStill(title, episode, key, width = 640, height = 360) {
  return episode?.stillUrl || title?.backdropUrl || stillImage(title?.slug ?? '', key, width, height)
}

/**
 * Episode stills for regular titles use Lorem Picsum (deterministic photos).
 * Kids titles draw from the cartoon set instead so their episode art stays on
 * theme.
 */
export function stillImage(slug, key, width = 640, height = 360) {
  if (KIDS_SLUGS.has(slug)) {
    const index = hashString(`${slug}-${key}`) % KIDS_CARTOON_STILLS.length
    return KIDS_CARTOON_STILLS[index]
  }
  return `https://picsum.photos/seed/zineflix-${encodeURIComponent(slug)}-${encodeURIComponent(key)}/${width}/${height}`
}

/** Tall cinematic photo used behind the sign-in panel. */
export const AUTH_IMAGE = pexels(713149, 1000, 1400)
