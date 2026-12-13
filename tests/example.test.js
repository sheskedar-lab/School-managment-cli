import { describe, expect, test } from 'vitest';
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

describe('School management tests', () => {
  test('parseCommand splits quoted titles and normalizes casing', () => {
    const result = parseCommand('COURSE add "JavaScript Core" 2026-11-16 4');

    expect(result).toEqual({
      command: 'course',
      subcommand: 'add',
      args: ['JavaScript Core', '2026-11-16', '4'],
    });
  });

  test('validateTraineeFields checks firstName, lastName, and email', () => {
    expect(validateTraineeFields('', 'Vermeer', 'daan@example.com'))
      .toBe('First name is required.');

    expect(validateTraineeFields('Daan', '', 'daan@example.com'))
      .toBe('Last name is required.');

    expect(validateTraineeFields('Daan', 'Vermeer', 'bad-email'))
      .toBe('A valid email address is required.');

    expect(validateTraineeFields('Daan', 'Vermeer', 'daan@example.com'))
      .toBe(null);
  });

  test('joinCourseRule and leaveCourseRule enforce enrollment rules', () => {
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

    const dup = joinCourseRule(trainees, courses, 1, 101);
    expect(dup.error).toMatch(/already enrolled/);

    const missingCourse = joinCourseRule(trainees, courses, 1, 999);
    expect(missingCourse.error).toMatch(/Course #999 not found/);

    const joined = joinCourseRule(trainees, courses, 1, 102);
    expect(joined.error).toBe(null);
    expect(joined.trainees[0].courseIds).toEqual([101, 102]);

    const left = leaveCourseRule(joined.trainees, 1, 101);
    expect(left.error).toBe(null);
    expect(left.trainees[0].courseIds).toEqual([102]);
  });

  test('validateCourseFields and buildCourseRecord validate dates and weeks', () => {
    expect(validateCourseFields('Node.js', '14-12-2026', 3)).not.toBe(null);
    expect(validateCourseFields('Node.js', '2026-12-14', -1)).not.toBe(null);
    expect(validateCourseFields('Node.js', '2026-12-14', 3)).toBe(null);

    const course = buildCourseRecord([], 'Node.js', '2026-12-14', 3);

    expect(course).toEqual({
      id: 101,
      title: 'Node.js',
      startDate: '2026-12-14',
      durationWeeks: 3,
    });
  });
});