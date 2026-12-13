import { describe, expect, test } from 'vitest';
import { parseCommand } from '../src/command-parser.js';

describe('Command Parser', () => {
  test('it should identify the main command', () => {
    const result = parseCommand('trainee add 12345 John Doe');
    expect(result.command).toBe('trainee');
  });

  test('it should identify the subcommand', () => {
    const result = parseCommand('trainee add 12345 John Doe');
    expect(result.subcommand).toBe('add');
  });

  test('it should identify the arguments', () => {
    const result = parseCommand('trainee add 12345 John Doe');
    expect(result.args).toEqual(['12345', 'John', 'Doe']);
  });

  test('should identify the main command and subcommand with extra spaces', () => {
    const result = parseCommand('  trainee   add   12345   John   Doe  ');
    expect(result.command).toBe('trainee');
    expect(result.subcommand).toBe('add');
    expect(result.args).toEqual(['12345', 'John', 'Doe']);
  });

  test('should handle commands with no arguments', () => {
    const result = parseCommand('trainee list');
    expect(result.command).toBe('trainee');
    expect(result.subcommand).toBe('list');
    expect(result.args).toEqual([]);
  });

  test('should trim whitespace from all parts of the command', () => {
    const result = parseCommand('  trainee   add   12345   John   Doe  ');
    expect(result.command).toBe('trainee');
    expect(result.subcommand).toBe('add');
    expect(result.args).toEqual(['12345', 'John', 'Doe']);
  });
});
