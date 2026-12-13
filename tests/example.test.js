import { expect, test } from 'vitest';
import { parseCommand } from '../src/command-parser.js';
import {
  validateTraineeFields,
  buildTraineeRecord,
  joinCourseRule,
  leaveCourseRule,
} from '../src/traineeCommands.js';
import {
  validateCourseFields,
  buildCourseRecord,
} from '../src/courseCommands.js';

test('parseCommand splits quoted titles and normalizes casing', () => {
  const result = parseCommand('COURSE add "JavaScript Core" 2026-11-16 4');
  expect(result).toEqual({
    command: 'course',
    subcommand: 'add',
    args: ['JavaScript Core', '2026-11-16', '4'],
  });
});

test('validateTraineeFields checks firstName, lastName, and email', () => {
  expect(validateTraineeFields('', 'Vermeer', 'daan@example.com')).toBe(
    'First name is required.'
  );
  expect(validateTraineeFields('Daan', '', 'daan@example.com')).toBe(
    'Last name is required.'
  );
  expect(validateTraineeFields('Daan', 'Vermeer', 'bad-email')).toBe(
    'A valid email address is required.'
  );
  expect(validateTraineeFields('Daan', 'Vermeer', 'daan@example.com')).toBeNull();
});

test('joinCourseRule and leaveCourseRule enforce enrollment invariants', () => {
  const trainees = [
    {
      id: 1,
      firstName: 'Sara',
      lastName: 'Al-Mansoor',
      email: 'sara@example.com',
      courseIds: [101],
    },
  ];
  const courses = [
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
  ];

  // Duplicate join rejected
  const dup = joinCourseRule(trainees, courses, 1, 101);
  expect(dup.error).toMatch(/already enrolled/);

  // Non-existent course rejected
  const missingCourse = joinCourseRule(trainees, courses, 1, 999);
  expect(missingCourse.error).toMatch(/Course #999 not found/);

  // Valid join succeeds
  const joined = joinCourseRule(trainees, courses, 1, 102);
  expect(joined.error).toBeNull();
  expect(joined.trainees[0].courseIds).toEqual([101, 102]);

  // Valid leave succeeds
  const left = leaveCourseRule(joined.trainees, 1, 101);
  expect(left.error).toBeNull();
  expect(left.trainees[0].courseIds).toEqual([102]);
});

test('validateCourseFields and buildCourseRecord validate dates and weeks', () => {
  expect(validateCourseFields('Node.js', '14-12-2026', 3)).not.toBeNull();
  expect(validateCourseFields('Node.js', '2026-12-14', -1)).not.toBeNull();
  expect(validateCourseFields('Node.js', '2026-12-14', 3)).toBeNull();

  const course = buildCourseRecord([], 'Node.js', '2026-12-14', 3);
  expect(course).toEqual({
    id: 101,
    title: 'Node.js',
    startDate: '2026-12-14',
    durationWeeks: 3,
  });
});