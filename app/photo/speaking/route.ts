import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

let cachedSpeakingPhoto: Uint8Array<ArrayBuffer> | undefined;

export const GET = async () => {
  if (!cachedSpeakingPhoto) {
    const path = join(process.cwd(), 'assets', 'images', 'photo-speaking.jpg');
    const buffer = await readFile(path);

    cachedSpeakingPhoto = new Uint8Array(buffer);
  }

  return new Response(cachedSpeakingPhoto, {
    headers: {
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      'Content-Type': 'image/jpeg',
    },
  });
};
