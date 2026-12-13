// Ready-made cover images (public/library). Drawn for the prototype in the brand palette.
const base = import.meta.env.BASE_URL

export const imageLibrary = [
  { id: 'night', label: 'Under the lights', src: `${base}library/night.svg` },
  { id: 'court', label: 'Court from above', src: `${base}library/court.svg` },
  { id: 'rackets', label: 'Rackets', src: `${base}library/rackets.svg` },
  { id: 'sunset', label: 'Sunset session', src: `${base}library/sunset.svg` },
  { id: 'ball', label: 'Ball', src: `${base}library/ball.svg` },
  { id: 'trophy', label: 'Trophy', src: `${base}library/trophy.svg` },
]

export const libraryImage = (id: string) => imageLibrary.find(i => i.id === id)!.src
