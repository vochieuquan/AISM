import React, { useState, useEffect, useMemo } from "react";
import {
  TestCase,
  Priority,
  Status,
  fetchTestCases,
  createTestCase,
  updateTestCase,
  deleteTestCase,
} from "../api/testcase.api";

export const TestCaseManager: React.FC = () => {
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState<string>("");
  const [filterPriority, setFilterPriority] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingTestCase, setEditingTestCase] = useState<TestCase | null>(null);
  const [deletingTestCase, setDeletingTestCase] = useState<TestCase | null>(null);

  // Form states
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    priority: Priority;
    status: Status;
  }>({
    title: "",
    description: "",
    priority: "MEDIUM",
    status: "ACTIVE",
  });

  const [formErrors, setFormErrors] = useState<{ title?: string; general?: string }>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Load test cases
  const loadData = async () => {
    try {
      setLoading(true);
      setApiError(null);
      const data = await fetchTestCases({
        priority: filterPriority || undefined,
        status: filterStatus || undefined,
        search: search || undefined,
      });
      setTestCases(data);
    } catch (err: any) {
      setApiError(err.message || "Failed to load test cases");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterPriority, filterStatus, search]);

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Metrics computation
  const metrics = useMemo(() => {
    const total = testCases.length;
    const active = testCases.filter((t) => t.status === "ACTIVE").length;
    const draft = testCases.filter((t) => t.status === "DRAFT").length;
    const critical = testCases.filter((t) => t.priority === "CRITICAL").length;
    const high = testCases.filter((t) => t.priority === "HIGH").length;
    return { total, active, draft, critical, high };
  }, [testCases]);

  // Form validation
  const validateForm = (): boolean => {
    const errors: { title?: string } = {};
    if (!formData.title.trim()) {
      errors.title = "Title is required and cannot be empty";
    } else if (formData.title.length > 200) {
      errors.title = "Title must not exceed 200 characters";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setFormData({
      title: "",
      description: "",
      priority: "MEDIUM",
      status: "ACTIVE",
    });
    setFormErrors({});
    setIsCreateOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (tc: TestCase) => {
    setEditingTestCase(tc);
    setFormData({
      title: tc.title,
      description: tc.description || "",
      priority: tc.priority,
      status: tc.status,
    });
    setFormErrors({});
  };

  // Submit Create or Edit
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      setFormErrors({});

      if (editingTestCase) {
        const updated = await updateTestCase(editingTestCase.id, {
          title: formData.title.trim(),
          description: formData.description.trim() || undefined,
          priority: formData.priority,
          status: formData.status,
        });
        setTestCases((prev) =>
          prev.map((t) => (t.id === updated.id ? updated : t))
        );
        showSuccess(`TestCase #${updated.id} updated successfully!`);
        setEditingTestCase(null);
      } else {
        const created = await createTestCase({
          title: formData.title.trim(),
          description: formData.description.trim() || undefined,
          priority: formData.priority,
          status: formData.status,
        });
        setTestCases((prev) => [created, ...prev]);
        showSuccess(`New TestCase #${created.id} created successfully!`);
        setIsCreateOpen(false);
      }
    } catch (err: any) {
      setFormErrors({ general: err.message || "An error occurred while saving." });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete
  const handleConfirmDelete = async () => {
    if (!deletingTestCase) return;

    try {
      setSubmitting(true);
      await deleteTestCase(deletingTestCase.id);
      setTestCases((prev) => prev.filter((t) => t.id !== deletingTestCase.id));
      showSuccess(`TestCase #${deletingTestCase.id} deleted successfully.`);
      setDeletingTestCase(null);
    } catch (err: any) {
      setApiError(err.message || "Failed to delete test case");
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityBadgeClass = (p: Priority) => {
    switch (p) {
      case "CRITICAL":
        return "badge-critical";
      case "HIGH":
        return "badge-high";
      case "MEDIUM":
        return "badge-medium";
      case "LOW":
        return "badge-low";
      default:
        return "";
    }
  };

  const getStatusBadgeClass = (s: Status) => {
    switch (s) {
      case "ACTIVE":
        return "badge-active";
      case "DRAFT":
        return "badge-draft";
      case "DEPRECATED":
        return "badge-deprecated";
      default:
        return "";
    }
  };

  return (
    <div className="qa-container">
      {/* Top Header */}
      <header className="qa-header">
        <div className="header-brand">
          <div className="brand-logo">🛡️</div>
          <div>
            <h1>AISM QA Hub</h1>
            <p className="subtitle">AI-Powered QA Orchestration Platform • AISD Lab 02 (Võ Chiếu Quân)</p>
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleOpenCreate}>
          <span className="btn-icon">+</span> Create Test Case
        </button>
      </header>

      {/* Notifications */}
      {successMessage && (
        <div className="alert alert-success">
          <span>✓</span> {successMessage}
        </div>
      )}
      {apiError && (
        <div className="alert alert-danger">
          <span>⚠️</span> {apiError}
          <button className="btn-close" onClick={() => setApiError(null)}>✕</button>
        </div>
      )}

      {/* Metrics Section */}
      <section className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Total TestCases</span>
          <span className="metric-value">{metrics.total}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Active Tests</span>
          <span className="metric-value text-success">{metrics.active}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Draft Tests</span>
          <span className="metric-value text-warning">{metrics.draft}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Critical & High</span>
          <span className="metric-value text-danger">{metrics.critical + metrics.high}</span>
        </div>
      </section>

      {/* Filter and Control Bar */}
      <section className="filter-bar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by title, description or [Suite] tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="clear-search" onClick={() => setSearch("")}>✕</button>
          )}
        </div>

        <div className="filter-group">
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="DRAFT">Draft</option>
            <option value="DEPRECATED">Deprecated</option>
          </select>

          {(filterPriority || filterStatus || search) && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setFilterPriority("");
                setFilterStatus("");
                setSearch("");
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      </section>

      {/* Test Cases Table / List */}
      <section className="table-wrapper">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading test cases from SQLite database...</p>
          </div>
        ) : testCases.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📂</div>
            <h3>No Test Cases Found</h3>
            <p>
              {search || filterPriority || filterStatus
                ? "No test cases matched your filter criteria. Try resetting filters."
                : "Your repository is empty. Create your first test case to get started."}
            </p>
            {!search && !filterPriority && !filterStatus && (
              <button className="btn btn-primary" onClick={handleOpenCreate}>
                Create First Test Case
              </button>
            )}
          </div>
        ) : (
          <table className="qa-table">
            <thead>
              <tr>
                <th style={{ width: "60px" }}>ID</th>
                <th>Title & Scenario</th>
                <th style={{ width: "120px" }}>Priority</th>
                <th style={{ width: "120px" }}>Status</th>
                <th style={{ width: "150px" }}>Created At</th>
                <th style={{ width: "160px", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {testCases.map((tc) => (
                <tr key={tc.id}>
                  <td className="tc-id">#{tc.id}</td>
                  <td>
                    <div className="tc-title">{tc.title}</div>
                    {tc.description && (
                      <div className="tc-desc">{tc.description}</div>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${getPriorityBadgeClass(tc.priority)}`}>
                      {tc.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(tc.status)}`}>
                      {tc.status}
                    </span>
                  </td>
                  <td className="tc-date">
                    {new Date(tc.createdAt).toLocaleDateString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div className="action-buttons">
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => handleOpenEdit(tc)}
                        title="Edit TestCase"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => setDeletingTestCase(tc)}
                        title="Delete TestCase"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Modal: Create / Edit TestCase */}
      {(isCreateOpen || editingTestCase) && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>
                {editingTestCase
                  ? `Edit TestCase #${editingTestCase.id}`
                  : "Create New TestCase"}
              </h2>
              <button
                className="btn-close"
                onClick={() => {
                  setIsCreateOpen(false);
                  setEditingTestCase(null);
                }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitForm}>
              {formErrors.general && (
                <div className="alert alert-danger">
                  <span>⚠️</span> {formErrors.general}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="title">
                  Title <span className="text-danger">*</span>
                </label>
                <input
                  id="title"
                  type="text"
                  placeholder="e.g. Verify OAuth Login with Google..."
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className={formErrors.title ? "input-error" : ""}
                  autoFocus
                />
                {formErrors.title && (
                  <span className="error-text">{formErrors.title}</span>
                )}
                <span className="helper-text">
                  Clear, descriptive scenario name (max 200 chars).
                </span>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description / Steps</label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="e.g. [SmokeTest] 1. Navigate to /login; 2. Click Google Auth button; 3. Assert redirect to dashboard."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
                <span className="helper-text">
                  Include preconditions, test steps, expected results, or suite tags.
                </span>
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label htmlFor="priority">Priority</label>
                  <select
                    id="priority"
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        priority: e.target.value as Priority,
                      })
                    }
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>

                <div className="form-group flex-1">
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as Status,
                      })
                    }
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="DEPRECATED">DEPRECATED</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingTestCase(null);
                  }}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingTestCase
                    ? "Save Changes"
                    : "Create TestCase"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Confirmation */}
      {deletingTestCase && (
        <div className="modal-backdrop">
          <div className="modal-card modal-confirm">
            <div className="modal-header">
              <h2>Confirm Deletion</h2>
              <button
                className="btn-close"
                onClick={() => setDeletingTestCase(null)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to permanently delete TestCase{" "}
                <strong>#{deletingTestCase.id}: {deletingTestCase.title}</strong>?
              </p>
              <p className="text-secondary" style={{ fontSize: "0.875rem", marginTop: "8px" }}>
                This action will remove the record from SQLite and cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeletingTestCase(null)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
