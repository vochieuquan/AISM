import { Task } from './types';

const STORAGE_KEY = 'team-board-tasks';

export function loadTasks(): Task[] {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      return [];
    }
    const parsed = JSON.parse(rawData);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed;
  } catch {
    // Edge case 1: Corrupted or invalid JSON in LocalStorage -> fallback to [] without crashing
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Silently handle quota exceeded or storage unavailable
  }
}
