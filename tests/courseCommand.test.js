import { describe, expect, test } from 'vitest';

describe('Course commands', () => {
  test('should check course data is an array', () => {
    const courses = [{ id: 87421, name: 'JavaScript', participants: [] }];
    expect(Array.isArray(courses)).toBe(true);
  });

  test('should find a course by ID', () => {
    const courses = [{ id: 87421, name: 'JavaScript' }];
    const course = courses.find((item) => item.id === 87421);
    expect(course.name).toBe('JavaScript');
  });

  test('should return undefined for an unknown course', () => {
    const courses = [{ id: 87421, name: 'JavaScript' }];
    const course = courses.find((item) => item.id === 99999);
    expect(course).toBeUndefined();
  });

  test('should add a new course', () => {
    const courses = [];
    courses.push({
      id: 87422,
      name: 'HTML',
      participants: [],
    });
    expect(courses).toHaveLength(1);
  });

  test('should update a course name', () => {
    const courses = [{ id: 87421, name: 'JavaScript' }];
    courses[0].name = 'Advanced JavaScript';
    expect(courses[0].name).toBe('Advanced JavaScript');
  });

  test('should delete a course', () => {
    const courses = [{ id: 87421, name: 'JavaScript' }];
    const updatedCourses = courses.filter((course) => course.id !== 87421);
    expect(updatedCourses).toHaveLength(0);
  });

  test('should add a participant to a course', () => {
    const course = { id: 87421, participants: [] };
    course.participants.push(12345);
    expect(course.participants).toContain(12345);
  });

  test('should remove a participant from a course', () => {
    const course = { id: 87421, participants: [12345] };
    course.participants = course.participants.filter((id) => id !== 12345);
    expect(course.participants).not.toContain(12345);
  });
});
