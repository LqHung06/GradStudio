// Only the bundled sample photographs have a compressed counterpart.
const artwork = new Set([
  '/art/graduation-portrait.png',
  '/art/graduation-group.png',
  '/art/graduation-diploma.png',
  '/art/portrait-window.png',
  '/art/couple-garden.png',
  '/art/family-afternoon.png',
]);

export function studioArt(url) {
  return artwork.has(url) ? url.replace('.png', '.webp') : url;
}
