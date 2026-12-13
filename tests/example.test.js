import test from 'node:test';
import assert from 'node:assert/strict';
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
  assert.deepEqual(result, {
    command: 'course',
    subcommand: 'add',
    args: ['JavaScript Core', '2026-11-16', '4'],
  });
});

test('validateTraineeFields checks firstName, lastName, and email', () => {
  assert.equal(
    validateTraineeFields('', 'Vermeer', 'daan@example.com'),
    'First name is required.'
  );
  assert.equal(
    validateTraineeFields('Daan', '', 'daan@example.com'),
    'Last name is required.'
  );
  assert.equal(
    validateTraineeFields('Daan', 'Vermeer', 'bad-email'),
    'A valid email address is required.'
  );
  assert.equal(
    validateTraineeFields('Daan', 'Vermeer', 'daan@example.com'),
    null
  );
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
  assert.match(dup.error, /already enrolled/);

  // Non-existent course rejected
  const missingCourse = joinCourseRule(trainees, courses, 1, 999);
  assert.match(missingCourse.error, /Course #999 not found/);

  // Valid join succeeds
  const joined = joinCourseRule(trainees, courses, 1, 102);
  assert.equal(joined.error, null);
  assert.deepEqual(joined.trainees[0].courseIds, [101, 102]);

  // Valid leave succeeds
  const left = leaveCourseRule(joined.trainees, 1, 101);
  assert.equal(left.error, null);
  assert.deepEqual(left.trainees[0].courseIds, [102]);
});

test('validateCourseFields and buildCourseRecord validate dates and weeks', () => {
  assert.notEqual(validateCourseFields('Node.js', '14-12-2026', 3), null);
  assert.notEqual(validateCourseFields('Node.js', '2026-12-14', -1), null);
  assert.equal(validateCourseFields('Node.js', '2026-12-14', 3), null);

  const course = buildCourseRecord([], 'Node.js', '2026-12-14', 3);
  assert.deepEqual(course, {
    id: 101,
    title: 'Node.js',
    startDate: '2026-12-14',
    durationWeeks: 3,
  });
});
