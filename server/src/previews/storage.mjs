import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const MAX_PREVIEW_BYTES = 5 * 1024 * 1024;

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);

/**
 * Inspects leading file bytes and returns verified image MIME type & extension, or null.
 */
export function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }
  if (buffer.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
    return { mimeType: 'image/png', ext: 'png' };
  }
  if (buffer.subarray(0, JPEG_MAGIC.length).equals(JPEG_MAGIC)) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }
  return null;
}

/**
 * Resolves a stored upload filename safely inside uploadDir without allowing traversal.
 */
export function resolveStoragePath(uploadDir, storageKey) {
  const root = path.resolve(uploadDir);
  const rawKey = String(storageKey || '');
  const safeName = path.basename(rawKey);
  const target = path.resolve(root, safeName);
  const rel = path.relative(root, target);
  if (
    !safeName ||
    safeName !== rawKey ||
    safeName === '.' ||
    safeName === '..' ||
    rel.startsWith('..') ||
    path.isAbsolute(rel)
  ) {
    throw new Error('Invalid storage path');
  }
  return target;
}

/**
 * Writes validated preview bytes to UPLOAD_DIR under a random UUID filename.
 */
export async function savePreviewFile(uploadDir, buffer, ext) {
  await mkdir(uploadDir, { recursive: true });
  const storageKey = `${randomUUID()}.${ext}`;
  const targetPath = resolveStoragePath(uploadDir, storageKey);
  await writeFile(targetPath, buffer);
  return { storageKey, targetPath };
}

export async function readPreviewFile(uploadDir, storageKey) {
  const targetPath = resolveStoragePath(uploadDir, storageKey);
  return readFile(targetPath);
}

export async function deleteFileQuiet(filePath) {
  if (!filePath) return;
  await rm(filePath, { force: true }).catch(() => {});
}
