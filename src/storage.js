import fs from 'node:fs/promises';
import path from 'node:path';

export const TRAINEES_FILE = path.resolve('data/trainees.json');
export const COURSES_FILE = path.resolve('data/courses.json');

export async function loadJsonArray(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const data = JSON.parse(content);
    return Array.isArray(parsedOrData(data)) ? data : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      await saveJsonArray(filePath, []);
      return [];
    }
    throw error;
  }
}

function parsedOrData(data) {
  return data;
}

export async function saveJsonArray(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
}
export function loadTraineeData() {
const data = fs.readFileSync(TRAINEE_DATA_FILE_PATH, 'utf-8');
  return JSON.parse(data);
}

export function saveTraineeData(traineeData) {
  const jsonData = JSON.stringify(traineeData, null, 2); // Pretty-print with 2 spaces indentation
  fs.writeFileSync(TRAINEE_DATA_FILE_PATH, jsonData);
}

export function loadCourseData() {
  const data = fs.readFileSync(COURSE_DATA_FILE_PATH, 'utf-8');
  return JSON.parse(data);
}


export function saveCourseData(courseData) {
  const jsonData = JSON.stringify(courseData, null, 2); // Pretty-print with 2 spaces indentation
  fs.writeFileSync(COURSE_DATA_FILE_PATH, jsonData);
}
