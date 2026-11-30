import { Task } from './types';

const STORAGE_KEY = 'team-board-tasks';

/**
 * Đọc danh sách công việc từ LocalStorage với cơ chế fallback an toàn
 * Nếu JSON bị lỗi hoặc dữ liệu không đúng cấu trúc mảng, trả về mảng rỗng []
 */
export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      console.warn('Dữ liệu lưu trữ không đúng định dạng mảng, khôi phục mặc định rỗng.');
      return [];
    }
    return parsed;
  } catch (error) {
    console.error('Không thể parse dữ liệu LocalStorage:', error);
    return [];
  }
}

/**
 * Ghi danh sách công việc vào LocalStorage với try-catch bao bọc
 */
export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Không thể ghi dữ liệu vào LocalStorage:', error);
  }
}
