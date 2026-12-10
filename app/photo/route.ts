import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

let cachedPhoto: Uint8Array<ArrayBuffer> | undefined;

export const GET = async () => {
  if (!cachedPhoto) {
    const path = join(process.cwd(), 'assets', 'images', 'photo.jpg');
    const buffer = await readFile(path);

    cachedPhoto = new Uint8Array(buffer);
  }

  return new Response(cachedPhoto, {
    headers: {
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      'Content-Type': 'image/jpeg',
    },
  });
};
