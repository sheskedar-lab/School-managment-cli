import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { parseCommand } from './command-parser.js';
import { handleTraineeCommand } from './traineeCommands.js';
import { handleCourseCommand } from './courseCommands.js';
import {
  TRAINEES_FILE,
  COURSES_FILE,
  loadJsonArray,
  saveJsonArray,
} from './storage.js';

export const INITIAL_COURSES = [
  {
    id: 101,
    title: 'CLI & Git Fundamentals',
    startDate: '2026-11-02',
    durationWeeks: 2,
  },
  {
    id: 102,
    title: 'JavaScript Core',
    startDate: '2026-11-16',
    durationWeeks: 4,
  },
  {
    id: 103,
    title: 'Node.js & File Persistence',
    startDate: '2026-12-14',
    durationWeeks: 3,
  },
  {
    id: 104,
    title: 'Web APIs & Databases',
    startDate: '2027-01-11',
    durationWeeks: 4,
  },
];

export const INITIAL_TRAINEES = [
  {
    id: 1,
    firstName: 'Sara',
    lastName: 'Al-Mansoor',
    email: 'sara.almansoor@example.com',
    courseIds: [101, 102],
  },
  {
    id: 2,
    firstName: 'Daan',
    lastName: 'Vermeer',
    email: 'daan.vermeer@example.com',
    courseIds: [101, 102, 103],
  },
  {
    id: 3,
    firstName: 'Fatima',
    lastName: 'Benali',
    email: 'fatima.benali@example.com',
    courseIds: [102],
  },
  {
    id: 4,
    firstName: 'Lucas',
    lastName: 'De Vries',
    email: 'lucas.devries@example.com',
    courseIds: [],
  },
  {
    id: 5,
    firstName: 'Amira',
    lastName: 'Hassan',
    email: 'amira.hassan@example.com',
    courseIds: [101],
  },
  {
    id: 6,
    firstName: 'Bram',
    lastName: 'Bakker',
    email: 'bram.bakker@example.com',
    courseIds: [102, 103],
  },
  {
    id: 7,
    firstName: 'Nadia',
    lastName: 'El-Khoury',
    email: 'nadia.elkhoury@example.com',
    courseIds: [101, 103, 104],
  },
  {
    id: 8,
    firstName: 'Noah',
    lastName: 'Janssen',
    email: 'noah.janssen@example.com',
    courseIds: [104],
  },
  {
    id: 9,
    firstName: 'Zainab',
    lastName: 'Mahmoud',
    email: 'zainab.mahmoud@example.com',
    courseIds: [101, 102],
  },
  {
    id: 10,
    firstName: 'Tessa',
    lastName: 'Visser',
    email: 'tessa.visser@example.com',
    courseIds: [],
  },
  {
    id: 11,
    firstName: 'Tariq',
    lastName: 'Mansouri',
    email: 'tariq.mansouri@example.com',
    courseIds: [102, 104],
  },
  {
    id: 12,
    firstName: 'Sanne',
    lastName: 'Meijer',
    email: 'sanne.meijer@example.com',
    courseIds: [101, 103],
  },
];

export const DATA_SOURCES = {
  traineesPath: TRAINEES_FILE,
  coursesPath: COURSES_FILE,
};

export async function ensureSeedData(paths = DATA_SOURCES) {
  let trainees = await loadJsonArray(paths.traineesPath);
  let courses = await loadJsonArray(paths.coursesPath);

  if (courses.length === 0) {
    courses = INITIAL_COURSES;
    await saveJsonArray(paths.coursesPath, courses);
  }

  if (trainees.length === 0) {
    trainees = INITIAL_TRAINEES;
    await saveJsonArray(paths.traineesPath, trainees);
  }

  return { trainees, courses };
}

function getHelpText() {
  return `
Available commands:
  trainee add <firstName> <lastName> <email>
  trainee list
  trainee get <id>
  trainee update <id> <firstName> <lastName> <email>
  trainee delete <id>
  trainee join <traineeId> <courseId>
  trainee leave <traineeId> <courseId>

  course add "<title>" <YYYY-MM-DD> <durationWeeks>
  course list
  course get <id>
  course update <id> "<title>" <YYYY-MM-DD> <durationWeeks>
  course delete <id>

  seed
  help
  exit
`.trim();
}

export async function executeCommandLine(line, paths = DATA_SOURCES) {
  const { command, subcommand, args } = parseCommand(line);

  if (!command) {
    return null;
  }

  switch (command) {
    case 'help':
      return getHelpText();

    case 'seed': {
      await saveJsonArray(paths.coursesPath, INITIAL_COURSES);
      await saveJsonArray(paths.traineesPath, INITIAL_TRAINEES);
      return 'Reset data/courses.json and data/trainees.json to initial dataset.';
    }

    case 'exit':
      return 'EXIT';

    case 'trainee':
    case 'trainees':
      return handleTraineeCommand(subcommand, args, paths);

    case 'course':
    case 'courses':
      return handleCourseCommand(subcommand, args, paths);

    default:
      return `Error: Unknown command "${command}". Type "help" to see valid commands.`;
  }
}

async function main() {
  const { trainees, courses } = await ensureSeedData(DATA_SOURCES);
  const rl = readline.createInterface({ input, output });

  console.log('School Management CLI ready.');
  console.log(
    `Trainees file: ${DATA_SOURCES.traineesPath} (${trainees.length} records)`
  );
  console.log(
    `Courses file:  ${DATA_SOURCES.coursesPath} (${courses.length} records)`
  );
  console.log('Type "help" for commands or "exit" to quit.');

  try {
    while (true) {
      const line = await rl.question('> ');
      const outputText = await executeCommandLine(line, DATA_SOURCES);
      if (outputText === 'EXIT') {
        console.log('Goodbye!');
        break;
      }
      if (outputText) {
        console.log(outputText);
      }
    }
  } finally {
    rl.close();
  }
}

const isEntry = process.argv[1] && import.meta.url.endsWith(process.argv[1]);
if (isEntry) {
  main().catch((err) => {
    console.error('Fatal error:', err.message);
    process.exitCode = 1;
  });
}
