import {
  COURSES_FILE,
  TRAINEES_FILE,
  loadJsonArray,
  saveJsonArray,
} from './storage.js';

export function validateCourseFields(title, startDate, durationWeeks) {
  if (!title || !title.trim()) {
    return 'Course title is required.';
  }
  if (!startDate || !/^\d{4}-\d{2}-\d{2}$/.test(startDate.trim())) {
    return 'Start date must follow YYYY-MM-DD format.';
  }
  const weeks = Number(durationWeeks);
  if (!Number.isInteger(weeks) || weeks <= 0) {
    return 'Duration must be a positive whole number of weeks.';
  }
  return null;
}

export function buildCourseRecord(courses, title, startDate, durationWeeks) {
  const nextId =
    courses.reduce(
      (maxId, item) => Math.max(maxId, Number(item.id) || 0),
      100
    ) + 1;

  return {
    id: nextId,
    title: title.trim(),
    startDate: startDate.trim(),
    durationWeeks: Number(durationWeeks),
  };
}

export function applyCourseUpdate(
  courses,
  id,
  title,
  startDate,
  durationWeeks
) {
  const numericId = Number(id);
  const exists = courses.some((c) => c.id === numericId);
  if (!exists) {
    return { error: `Course #${id} does not exist.`, courses };
  }

  const updated = courses.map((c) =>
    c.id === numericId
      ? {
          ...c,
          title: title.trim(),
          startDate: startDate.trim(),
          durationWeeks: Number(durationWeeks),
        }
      : c
  );

  return { error: null, courses: updated };
}

export async function handleCourseCommand(
  subcommand,
  args,
  paths = { coursesPath: COURSES_FILE, traineesPath: TRAINEES_FILE }
) {
  const courses = await loadJsonArray(paths.coursesPath);
  const trainees = await loadJsonArray(paths.traineesPath);

  switch (subcommand) {
    case 'add': {
      const [title, startDate, durationWeeks] = args;
      const err = validateCourseFields(title, startDate, durationWeeks);
      if (err) {
        return `Error: ${err} Usage: course add "<title>" <YYYY-MM-DD> <durationWeeks>`;
      }
      const created = buildCourseRecord(
        courses,
        title,
        startDate,
        durationWeeks
      );
      await saveJsonArray(paths.coursesPath, [...courses, created]);
      return `Added course #${created.id}: "${created.title}" starting ${created.startDate} (${created.durationWeeks} weeks)`;
    }

    case 'list': {
      if (courses.length === 0) {
        return 'No courses found.';
      }
      return courses
        .map((c) => {
          const enrolledCount = trainees.filter((t) =>
            t.courseIds.includes(c.id)
          ).length;
          return `#${c.id} | ${c.title} | Starts: ${c.startDate} | ${c.durationWeeks} weeks | Trainees: ${enrolledCount}`;
        })
        .join('\n');
    }

    case 'get': {
      const [id] = args;
      const course = courses.find((c) => c.id === Number(id));
      if (!course) {
        return `Error: Course #${id} not found.`;
      }
      const participants = trainees
        .filter((t) => t.courseIds.includes(course.id))
        .map((t) => `#${t.id} ${t.firstName} ${t.lastName}`)
        .join(', ');

      return [
        `ID: ${course.id}`,
        `Title: ${course.title}`,
        `Start Date: ${course.startDate}`,
        `Duration: ${course.durationWeeks} weeks`,
        `Participants: ${participants || 'None'}`,
      ].join('\n');
    }

    case 'update': {
      const [id, title, startDate, durationWeeks] = args;
      if (!id || !title || !startDate || !durationWeeks) {
        return 'Error: Usage: course update <id> "<title>" <YYYY-MM-DD> <durationWeeks>';
      }
      const err = validateCourseFields(title, startDate, durationWeeks);
      if (err) {
        return `Error: ${err}`;
      }
      const result = applyCourseUpdate(
        courses,
        id,
        title,
        startDate,
        durationWeeks
      );
      if (result.error) {
        return `Error: ${result.error}`;
      }
      await saveJsonArray(paths.coursesPath, result.courses);
      return `Updated course #${id}.`;
    }

    case 'delete': {
      const [id] = args;
      const numericId = Number(id);
      if (!courses.some((c) => c.id === numericId)) {
        return `Error: Course #${id} not found.`;
      }
      const remainingCourses = courses.filter((c) => c.id !== numericId);
      const cleanedTrainees = trainees.map((t) => ({
        ...t,
        courseIds: t.courseIds.filter((cId) => cId !== numericId),
      }));
      await saveJsonArray(paths.coursesPath, remainingCourses);
      await saveJsonArray(paths.traineesPath, cleanedTrainees);
      return `Deleted course #${numericId} and removed it from trainee enrollments.`;
    }

    default:
      return 'Unknown course subcommand. Available: add, list, get, update, delete';
  }
}
