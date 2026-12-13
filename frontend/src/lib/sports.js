import { SPORT_IMAGES } from './images'

/**
 * Sports hubs shown in the "Popular sports" grid on the Sports page.
 *
 * The catalogue models every sport as one "Sport" genre, so each hub maps to a
 * set of title slugs. Keeping the mapping here means the grid can filter titles
 * instantly without another API round-trip.
 */
export const POPULAR_SPORTS = [
  {
    key: 'cricket',
    label: 'Cricket',
    tagline: 'Big hits, final overs',
    image: SPORT_IMAGES.cricket,
    slugs: ['sunday-cricket-club', 'the-long-off'],
  },
  {
    key: 'football',
    label: 'Football',
    tagline: 'Ninety minutes, one dream',
    image: SPORT_IMAGES.football,
    slugs: ['the-final-whistle', 'goal-line'],
  },
  {
    key: 'hockey',
    label: 'Hockey',
    tagline: 'Speed, sticks and goals',
    image: SPORT_IMAGES.hockey,
    slugs: ['third-period'],
  },
  {
    key: 'basketball',
    label: 'Basketball',
    tagline: 'Buzzer beaters',
    image: SPORT_IMAGES.basketball,
    slugs: ['overtime', 'court-kings'],
  },
  {
    key: 'tennis',
    label: 'Tennis',
    tagline: 'Every point counts',
    image: SPORT_IMAGES.tennis,
    slugs: ['centre-court'],
  },
  {
    key: 'boxing',
    label: 'Boxing',
    tagline: 'Twelve rounds, no way out',
    image: SPORT_IMAGES.boxing,
    slugs: ['ring-masters'],
  },
  {
    key: 'motorsport',
    label: 'Motorsport',
    tagline: 'Flat out, every lap',
    image: SPORT_IMAGES.motorsport,
    slugs: ['redline', 'velocity'],
  },
  {
    key: 'horse-racing',
    label: 'Horse racing',
    tagline: 'Won by a nose',
    image: SPORT_IMAGES['horse-racing'],
    slugs: ['photo-finish', 'the-great-derby'],
  },
]
