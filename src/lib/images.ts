import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/img/*.{jpg,png}', { eager: true });

/** A photo or logo from src/assets/img by file name without extension. */
export function img(name: string): ImageMetadata {
  const f = files[`../assets/img/${name}.jpg`] ?? files[`../assets/img/${name}.png`];
  if (!f) throw new Error(`Missing image: ${name}`);
  return f.default;
}
