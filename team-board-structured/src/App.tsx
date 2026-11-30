import React, { useState, useEffect } from 'react';
import { Task, TaskStatus } from './types';
import { loadTasks, saveTasks } from './storage';
import './App.css';

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Load tasks on mount
  useEffect(() => {
    setTasks(loadTasks());
  }, []);

  // Save tasks on changes
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();

    // Edge case 2: Title validation (empty, whitespace-only, > 80 chars)
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Tiêu đề công việc không được để trống.');
      return;
    }

    if (trimmedTitle.length > 80) {
      setError('Tiêu đề công việc không được vượt quá 80 ký tự.');
      return;
    }

    setError(null);

    const newTask: Task = {
      id: crypto.randomUUID(), // Edge case 3: crypto.randomUUID() without external libraries
      title: trimmedTitle,
      assignee: assignee.trim() || undefined,
      createdAt: new Date().toISOString(),
      status: 'todo',
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle('');
    setAssignee('');
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleMoveTask = (id: string, direction: 'left' | 'right') => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        let newStatus: TaskStatus = t.status;
        if (direction === 'right') {
          if (t.status === 'todo') newStatus = 'doing';
          else if (t.status === 'doing') newStatus = 'done';
        } else if (direction === 'left') {
          if (t.status === 'done') newStatus = 'doing';
          else if (t.status === 'doing') newStatus = 'todo';
        }
        return { ...t, status: newStatus };
      })
    );
  };

  const formatDate = (isoString: string): string => {
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return isoString;
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return isoString;
    }
  };

  const renderColumn = (status: TaskStatus, label: string) => {
    const colTasks = tasks.filter((t) => t.status === status);

    return (
      <div className={`column col-${status}`}>
        <div className="column-header">
          <h2>{label}</h2>
          <span className="count-pill">{colTasks.length}</span>
        </div>
        <div className="task-list">
          {colTasks.length === 0 ? (
            <p className="empty-col">Chưa có công việc nào</p>
          ) : (
            colTasks.map((task) => (
              <div key={task.id} className="task-card">
                <div className="task-card-header">
                  <h3 className="task-title">{task.title}</h3>
                  <button
                    className="btn-delete"
                    onClick={() => handleDeleteTask(task.id)}
                    title="Xóa công việc"
                    aria-label="Xóa"
                  >
                    ✕
                  </button>
                </div>
                <div className="task-meta">
                  <span className="task-assignee">
                    {task.assignee ? `👤 ${task.assignee}` : '👤 Chưa phân công'}
                  </span>
                  <span className="task-date">📅 {formatDate(task.createdAt)}</span>
                </div>
                <div className="task-actions">
                  {status !== 'todo' && (
                    <button
                      className="btn-move"
                      onClick={() => handleMoveTask(task.id, 'left')}
                      title="Chuyển sang cột trước"
                    >
                      ←
                    </button>
                  )}
                  {status !== 'done' && (
                    <button
                      className="btn-move"
                      onClick={() => handleMoveTask(task.id, 'right')}
                      title="Chuyển sang cột tiếp theo"
                    >
                      →
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="board-app">
      <header className="board-header">
        <h1>Bảng Quản Lý Công Việc Nhóm</h1>
        <p>Phiên bản Structured Prompt - Giới hạn tối đa 5 file trong src/</p>
      </header>

      <section className="task-form-card">
        <form onSubmit={handleAddTask} className="task-form" noValidate>
          <div className="form-row">
            <div className="form-group title-group">
              <label htmlFor="task-title">Tên công việc *</label>
              <input
                id="task-title"
                type="text"
                placeholder="Nhập tên công việc (tối đa 80 ký tự)..."
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                className={error ? 'input-error' : ''}
              />
              {error && <span className="error-text">{error}</span>}
            </div>

            <div className="form-group assignee-group">
              <label htmlFor="task-assignee">Người phụ trách (Tùy chọn)</label>
              <input
                id="task-assignee"
                type="text"
                placeholder="Ví dụ: Võ Chiếu Quân..."
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-submit">
              + Thêm công việc
            </button>
          </div>
        </form>
      </section>

      <main className="board-columns">
        {renderColumn('todo', 'To do')}
        {renderColumn('doing', 'Doing')}
        {renderColumn('done', 'Done')}
      </main>
    </div>
  );
}

export default App;
