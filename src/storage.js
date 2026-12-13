import fs from 'node:fs/promises';
import path from 'node:path';

export const TRAINEES_FILE = path.resolve('data/trainees.json');
export const COURSES_FILE = path.resolve('data/courses.json');

export async function loadJsonArray(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const data = JSON.parse(content);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      await saveJsonArray(filePath, []);
      return [];
    }
    throw error;
  }
}

export async function saveJsonArray(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
}
