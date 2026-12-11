import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  journalIllustrations, journalImageBudget, journalImageDirectory, journalWidths
} from '../../lib/journal-illustrations.js';

async function encode(image, format, path) {
  for (let quality = format === 'webp' ? 78 : 50; quality >= 30; quality -= 4) {
    const buffer = await image.clone().toFormat(format, { quality, effort: 4 }).toBuffer();
    if (buffer.length <= journalImageBudget) {
      await writeFile(path, buffer);
      return;
    }
  }
  throw new Error(`Carnet illustration exceeds its byte budget: ${path}`);
}

export async function buildJournalIllustrations(publicDirectory) {
  // Import lazily so repository-inventory tests can still run before npm ci.
  const { default: sharp } = await import('sharp');
  await mkdir(join(publicDirectory, journalImageDirectory), { recursive: true });
  const generated = [];
  for (let index = 0; index < journalIllustrations.length; index += 3) {
    const batch = journalIllustrations.slice(index, index + 3);
    const files = await Promise.all(batch.map(async ({ name, source, focus }) => {
      const original = sharp(source);
      const { width, height } = await original.metadata();
      const cropWidth = Math.min(width, Math.round(height * 16 / 10));
      const cropHeight = Math.min(height, Math.round(width * 10 / 16));
      const crop = original.extract({
        left: Math.round((width - cropWidth) * focus),
        top: Math.round((height - cropHeight) * 0.45),
        width: cropWidth,
        height: cropHeight
      });
      const outputs = [];
      for (const size of journalWidths) {
        const image = crop.clone().resize(size, size * 10 / 16).toColourspace('srgb');
        for (const format of ['avif', 'webp']) {
          const path = `${journalImageDirectory}/${name}-${size}.${format}`;
          await encode(image, format, join(publicDirectory, path));
          outputs.push(path);
        }
      }
      return outputs;
    }));
    generated.push(...files.flat());
  }
  return generated;
}
