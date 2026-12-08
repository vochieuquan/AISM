import React from "react";

export interface TestCaseItem {
  id: number;
  title: string;
  description?: string | null;
  priority: string;
  status: string;
}

interface TestCaseCardGridProps {
  items: TestCaseItem[];
  loading: boolean;
  error: string | null;
  onEdit: (item: TestCaseItem) => void;
  onDelete: (id: number) => void;
}

export const TestCaseCardGrid: React.FC<TestCaseCardGridProps> = ({
  items,
  loading,
  error,
  onEdit,
  onDelete,
}) => {
  if (loading) {
    return <p role="status">Đang tải danh sách TestCase...</p>;
  }

  if (error) {
    return (
      <p role="alert" style={{ color: "var(--color-danger)" }}>
        {error}
      </p>
    );
  }

  if (items.length === 0) {
    return <p>Chưa có kịch bản kiểm thử nào.</p>;
  }

  return (
    <div className="testcase-card-grid">
      {items.map((tc) => (
        <article key={tc.id} className="testcase-card">
          <header className="testcase-card-header">
            <span className="badge">{tc.priority}</span>
            <span className="badge">{tc.status}</span>
          </header>
          <h3>{tc.title}</h3>
          {tc.description && <p>{tc.description}</p>}
          <footer className="testcase-card-actions">
            <button type="button" onClick={() => onEdit(tc)}>
              Edit
            </button>
            <button type="button" onClick={() => onDelete(tc.id)}>
              Delete
            </button>
          </footer>
        </article>
      ))}
    </div>
  );
};
