import placeholder from '@app/assets/img/dead.jpg';

export function resolveArtwork(src?: string | null): string {
  return !src || /\/(?:artwork_)?dead(?:\.sm)?\.jpg(?:[?#].*)?$/i.test(src) ? placeholder : src;
}
