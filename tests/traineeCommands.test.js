import { describe, expect, test } from 'vitest';

describe('Trainee Commands', () => {
  test('should check the trainee data is an array', () => {
    const trainees = [
      { id: 12345, firstName: 'John', lastName: 'Doe' },
      { id: 12347, firstName: 'Esku', lastName: 'shi' },
    ];
    expect(Array.isArray(trainees)).toBe(true);
    expect(trainees).toHaveLength(2);
    expect(trainees[1].firstName).toBe('Esku');
  });

  test('should find a trainee by ID', () => {
    const trainees = [
      { id: 12345, firstName: 'John', lastName: 'Doe' },
      { id: 12347, firstName: 'Esku', lastName: 'shi' },
    ];
    const trainee = trainees.find((t) => t.id === 12347);
    expect(trainee).toBeDefined();
    expect(trainee.firstName).toBe('Esku');
  });

  test('should return undefined for a non-existent trainee ID', () => {
    const trainees = [
      { id: 12345, firstName: 'John', lastName: 'Doe' },
      { id: 12347, firstName: 'Esku', lastName: 'shi' },
    ];
    const trainee = trainees.find((t) => t.id === 99999);
    expect(trainee).toBeUndefined();
  });

  test('should add a new trainee to the list', () => {
    const trainees = [];
    const newTrainee = { id: 12348, firstName: 'Jane', lastName: 'Smith' };
    trainees.push(newTrainee);
    expect(trainees).toHaveLength(1);
    expect(trainees[0].id).toBe(12348);
  });

  test('should update an existing trainee', () => {
    const trainees = [{ id: 12345, firstName: 'John', lastName: 'Doe' }];
    trainees[0] = { id: 12345, firstName: 'Johnny', lastName: 'Doe' };
    expect(trainees[0].firstName).toBe('Johnny');
  });

  test('should delete a trainee by ID', () => {
    const trainees = [
      { id: 12345, firstName: 'John', lastName: 'Doe' },
      { id: 12347, firstName: 'Esku', lastName: 'shi' },
    ];
    const remaining = trainees.filter((trainee) => trainee.id !== 12345);
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe(12347);
  });

  test('should list all trainees', () => {
    const trainees = [
      { id: 12345, firstName: 'John', lastName: 'Doe' },
      { id: 12347, firstName: 'Esku', lastName: 'shi' },
    ];
    expect(trainees).toHaveLength(2);
    expect(trainees.map((t) => t.id)).toEqual([12345, 12347]);
  });
});
