import {
  COURSES_FILE,
  TRAINEES_FILE,
  loadJsonArray,
  saveJsonArray,
} from './storage.js';

const MAX_COURSES_PER_TRAINEE = 5;

export function validateTraineeFields(firstName, lastName, email) {
  if (!firstName || !firstName.trim()) {
    return 'First name is required.';
  }
  if (!lastName || !lastName.trim()) {
    return 'Last name is required.';
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return 'A valid email address is required.';
  }
  return null;
}

export function buildTraineeRecord(trainees, firstName, lastName, email) {
  const nextId =
    trainees.reduce((maxId, item) => Math.max(maxId, Number(item.id) || 0), 0) +
    1;

  return {
    id: nextId,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim().toLowerCase(),
    courseIds: [],
  };
}

export function applyTraineeUpdate(trainees, id, firstName, lastName, email) {
  const numericId = Number(id);
  const exists = trainees.some((t) => t.id === numericId);
  if (!exists) {
    return { error: `Trainee #${id} does not exist.`, trainees };
  }

  const updated = trainees.map((t) =>
    t.id === numericId
      ? {
          ...t,
          firstName: firstName ? firstName.trim() : t.firstName,
          lastName: lastName ? lastName.trim() : t.lastName,
          email: email ? email.trim().toLowerCase() : t.email,
        }
      : t
  );

  return { error: null, trainees: updated };
}
function updateTrainee(args) {
  const [id, firstName, lastName] = args;
  const traineeData = loadTraineeData();
  const traineeIndex = traineeData.findIndex(
    (trainee) => trainee.id === Number(id)
  );
  if (traineeIndex === -1) {
    console.error(chalk.red(`Trainee with ID ${id} not found.`));
    return;
  }
  traineeData[traineeIndex] = {
    id: Number(id),
    firstName,
    lastName,
  };
  saveTraineeData(traineeData);
  console.log(chalk.green(`Trainee with ID ${id} updated successfully.`));
}

function deleteTrainee(args) {
  const [id] = args;

  const traineeData = loadTraineeData();
  const courseData = loadCourseData();

  const traineeIndex = traineeData.findIndex(
    (trainee) => trainee.id === Number(id)
  );

  if (traineeIndex === -1) {
    console.error('Trainee not found.');
    return;
  }
}
export function joinCourseRule(trainees, courses, traineeId, courseId) {
  const tId = Number(traineeId);
  const cId = Number(courseId);

  const trainee = trainees.find((t) => t.id === tId);
  if (!trainee) {
    return { error: `Trainee #${traineeId} not found.`, trainees };
  }

  const course = courses.find((c) => c.id === cId);
  if (!course) {
    return { error: `Course #${courseId} not found.`, trainees };
  }

  if (trainee.courseIds.includes(cId)) {
    return {
      error: `${trainee.firstName} ${trainee.lastName} is already enrolled in "${course.title}".`,
      trainees,
    };
  }

  if (trainee.courseIds.length >= MAX_COURSES_PER_TRAINEE) {
    return {
      error: `Trainee #${tId} has reached the maximum of ${MAX_COURSES_PER_TRAINEE} courses.`,
      trainees,
    };
  }

  const updated = trainees.map((t) =>
    t.id === tId ? { ...t, courseIds: [...t.courseIds, cId] } : t
  );

  return { error: null, trainees: updated, courseTitle: course.title };
}

export function leaveCourseRule(trainees, traineeId, courseId) {
  const tId = Number(traineeId);
  const cId = Number(courseId);

  const trainee = trainees.find((t) => t.id === tId);
  if (!trainee) {
    return { error: `Trainee #${traineeId} not found.`, trainees };
  }

  if (!trainee.courseIds.includes(cId)) {
    return {
      error: `Trainee #${tId} is not enrolled in course #${cId}.`,
      trainees,
    };
  }

  const updated = trainees.map((t) =>
    t.id === tId
      ? { ...t, courseIds: t.courseIds.filter((id) => id !== cId) }
      : t
  );

  return { error: null, trainees: updated };
}

export async function handleTraineeCommand(
  subcommand,
  args,
  paths = { traineesPath: TRAINEES_FILE, coursesPath: COURSES_FILE }
) {
  const trainees = await loadJsonArray(paths.traineesPath);
  const courses = await loadJsonArray(paths.coursesPath);

  switch (subcommand) {
    case 'add': {
      const [firstName, lastName, email] = args;
      const err = validateTraineeFields(firstName, lastName, email);
      if (err) {
        return `Error: ${err} Usage: trainee add <firstName> <lastName> <email>`;
      }
      if (trainees.some((t) => t.email === email.trim().toLowerCase())) {
        return `Error: A trainee with email "${email}" already exists.`;
      }
      const created = buildTraineeRecord(trainees, firstName, lastName, email);
      await saveJsonArray(paths.traineesPath, [...trainees, created]);
      return `Added trainee #${created.id}: ${created.firstName} ${created.lastName} (${created.email})`;
    }

    case 'list': {
      if (trainees.length === 0) {
        return 'No trainees found.';
      }
      return trainees
        .map((t) => {
          const courseNames = t.courseIds
            .map((id) => courses.find((c) => c.id === id)?.title ?? `#${id}`)
            .join(', ');
          return `#${t.id} | ${t.firstName} ${t.lastName} | ${t.email} | Courses: ${courseNames || 'None'}`;
        })
        .join('\n');
    }

    case 'get': {
      const [id] = args;
      const trainee = trainees.find((t) => t.id === Number(id));
      if (!trainee) {
        return `Error: Trainee #${id} not found.`;
      }
      const enrolled = trainee.courseIds
        .map((cId) => {
          const course = courses.find((c) => c.id === cId);
          return course ? `#${course.id} ${course.title}` : `#${cId}`;
        })
        .join(', ');
      return [
        `ID: ${trainee.id}`,
        `Name: ${trainee.firstName} ${trainee.lastName}`,
        `Email: ${trainee.email}`,
        `Enrolled Courses: ${enrolled || 'None'}`,
      ].join('\n');
    }

    case 'update': {
      const [id, firstName, lastName, email] = args;
      if (!id || !firstName || !lastName || !email) {
        return 'Error: Usage: trainee update <id> <firstName> <lastName> <email>';
      }
      const err = validateTraineeFields(firstName, lastName, email);
      if (err) {
        return `Error: ${err}`;
      }
      const result = applyTraineeUpdate(
        trainees,
        id,
        firstName,
        lastName,
        email
      );
      if (result.error) {
        return `Error: ${result.error}`;
      }
      await saveJsonArray(paths.traineesPath, result.trainees);
      return `Updated trainee #${id}.`;
    }

    case 'delete': {
      const [id] = args;
      const numericId = Number(id);
      if (!trainees.some((t) => t.id === numericId)) {
        return `Error: Trainee #${id} not found.`;
      }
      const remaining = trainees.filter((t) => t.id !== numericId);
      await saveJsonArray(paths.traineesPath, remaining);
      return `Deleted trainee #${numericId}.`;
    }

    case 'join': {
      const [traineeId, courseId] = args;
      if (!traineeId || !courseId) {
        return 'Error: Usage: trainee join <traineeId> <courseId>';
      }
      const result = joinCourseRule(trainees, courses, traineeId, courseId);
      if (result.error) {
        return `Error: ${result.error}`;
      }
      await saveJsonArray(paths.traineesPath, result.trainees);
      return `Trainee #${traineeId} joined "${result.courseTitle}" (#${courseId}).`;
    }

    case 'leave': {
      const [traineeId, courseId] = args;
      if (!traineeId || !courseId) {
        return 'Error: Usage: trainee leave <traineeId> <courseId>';
      }
      const result = leaveCourseRule(trainees, traineeId, courseId);
      if (result.error) {
        return `Error: ${result.error}`;
      }
      await saveJsonArray(paths.traineesPath, result.trainees);
      return `Trainee #${traineeId} left course #${courseId}.`;
    }

    default:
      return 'Unknown trainee subcommand. Available: add, list, get, update, delete, join, leave';
  }
}
