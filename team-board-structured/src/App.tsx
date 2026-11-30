import React, { useState } from 'react';
import { Task, TaskStatus } from './types';
import { loadTasks, saveTasks } from './storage';
import './App.css';

const MAX_TITLE_LENGTH = 80;

function formatDisplayDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return 'N/A';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return 'N/A';
  }
}

export function App(): React.JSX.Element {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [titleInput, setTitleInput] = useState<string>('');
  const [assigneeInput, setAssigneeInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Cập nhật tasks và đồng bộ ngay với LocalStorage
  const updateTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    saveTasks(newTasks);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = titleInput.trim();
    const trimmedAssignee = assigneeInput.trim();

    // Kiểm tra ràng buộc hợp lệ của Title (Bắt buộc, trimmed, max 80 ký tự)
    if (!trimmedTitle) {
      setErrorMessage('Tiêu đề công việc không được để trống.');
      return;
    }

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setErrorMessage(
        `Tiêu đề không được vượt quá ${MAX_TITLE_LENGTH} ký tự (hiện có ${trimmedTitle.length} ký tự).`
      );
      return;
    }

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: trimmedTitle,
      assignee: trimmedAssignee || undefined,
      createdAt: new Date().toISOString(),
      status: 'todo',
    };

    updateTasks([newTask, ...tasks]);
    setTitleInput('');
    setAssigneeInput('');
    setErrorMessage('');
  };

  const handleDeleteTask = (id: string) => {
    updateTasks(tasks.filter((t) => t.id !== id));
  };

  const handleMoveStatus = (id: string, targetStatus: TaskStatus) => {
    updateTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, status: targetStatus } : task
      )
    );
  };

  const columns: { status: TaskStatus; title: string; className: string }[] = [
    { status: 'todo', title: 'To do', className: 'col-todo' },
    { status: 'doing', title: 'Doing', className: 'col-doing' },
    { status: 'done', title: 'Done', className: 'col-done' },
  ];

  return (
    <div className="board-app">
      {/* Header */}
      <header className="app-header">
        <div className="header-title-group">
          <h1>Team Task Board</h1>
          <p className="header-subtitle">
            Hệ thống bảng Kanban tiêu chuẩn phát triển theo Structured Prompt (React + Vite + TypeScript)
          </p>
        </div>
        <div className="author-badge">
          Sinh viên: <strong>Ngô Sỹ Gia</strong>
        </div>
      </header>

      {/* Task Creation Form */}
      <section className="task-form-card">
        <h2 className="form-title">Tạo công việc mới</h2>
        <form onSubmit={handleCreateTask} noValidate>
          <div className="form-row">
            <div className="input-group input-title-wrap">
              <input
                type="text"
                className={`form-input ${errorMessage ? 'input-error' : ''}`}
                placeholder="Nhập tiêu đề công việc (tối đa 80 ký tự)..."
                value={titleInput}
                onChange={(e) => {
                  setTitleInput(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
              />
              {errorMessage && (
                <div className="inline-error-msg" role="alert">
                  <span>⚠️</span> {errorMessage}
                </div>
              )}
            </div>

            <div className="input-group input-assignee-wrap">
              <input
                type="text"
                className="form-input"
                placeholder="Người thực hiện (tùy chọn)..."
                value={assigneeInput}
                onChange={(e) => setAssigneeInput(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-submit">
              + Thêm công việc
            </button>
          </div>
        </form>
      </section>

      {/* Kanban Columns */}
      <main className="columns-grid">
        {columns.map(({ status, title, className }) => {
          const colTasks = tasks.filter((t) => t.status === status);

          return (
            <section key={status} className={`board-col ${className}`}>
              <div className="col-header">
                <div className="col-title-area">
                  <h3 className="col-title">{title}</h3>
                </div>
                <span className="col-count">{colTasks.length}</span>
              </div>

              <div className="task-list">
                {colTasks.length === 0 ? (
                  <div className="empty-placeholder">Chưa có công việc nào</div>
                ) : (
                  colTasks.map((task) => (
                    <article key={task.id} className="task-card">
                      <div className="card-main">
                        <h4 className="card-title-text">{task.title}</h4>
                        <button
                          type="button"
                          className="btn-delete"
                          title="Xóa công việc"
                          onClick={() => handleDeleteTask(task.id)}
                        >
                          &times;
                        </button>
                      </div>

                      <div className="card-meta-row">
                        <span
                          className={`assignee-chip ${
                            task.assignee ? '' : 'unassigned'
                          }`}
                        >
                          👤 {task.assignee || 'Chưa phân công'}
                        </span>
                        <span className="date-text">
                          {formatDisplayDate(task.createdAt)}
                        </span>
                      </div>

                      <div className="card-footer-actions">
                        {status === 'doing' && (
                          <button
                            type="button"
                            className="nav-btn btn-back"
                            onClick={() => handleMoveStatus(task.id, 'todo')}
                          >
                            &larr; To do
                          </button>
                        )}
                        {status === 'done' && (
                          <button
                            type="button"
                            className="nav-btn btn-back"
                            onClick={() => handleMoveStatus(task.id, 'doing')}
                          >
                            &larr; Doing
                          </button>
                        )}

                        {status === 'todo' && (
                          <button
                            type="button"
                            className="nav-btn btn-forward"
                            onClick={() => handleMoveStatus(task.id, 'doing')}
                          >
                            Doing &rarr;
                          </button>
                        )}
                        {status === 'doing' && (
                          <button
                            type="button"
                            className="nav-btn btn-forward"
                            onClick={() => handleMoveStatus(task.id, 'done')}
                          >
                            Done &rarr;
                          </button>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}

export default App;
