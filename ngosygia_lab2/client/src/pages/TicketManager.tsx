import React, { useState, useEffect, useMemo } from 'react';
import {
  Ticket,
  TicketCategory,
  TicketStatus,
  TicketPriority,
  CreateTicketInput,
  fetchTickets,
  createTicket,
  updateTicket,
  deleteTicket,
} from '../api/ticket.api';

export const TicketManager: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);

  // Form states for Create
  const [formData, setFormData] = useState<CreateTicketInput>({
    title: '',
    description: '',
    category: 'BUG',
    status: 'OPEN',
    priority: 'MEDIUM',
    assignee: 'Ngô Sỹ Gia',
  });
  const [formErrors, setFormErrors] = useState<{ title?: string }>({});

  // Show notification
  const notifySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const loadTickets = async () => {
    try {
      setLoading(true);
      setApiError(null);
      const data = await fetchTickets({
        status: statusFilter,
        category: categoryFilter,
        priority: priorityFilter,
        search: searchTerm,
      });
      setTickets(data);
    } catch (err: any) {
      setApiError(err.message || 'Lỗi khi tải danh sách ticket');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [statusFilter, categoryFilter, priorityFilter]);

  // Handle Search Debounce or submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadTickets();
  };

  // Metrics calculation
  const metrics = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter((t) => t.status === 'OPEN').length;
    const inProgress = tickets.filter((t) => t.status === 'IN_PROGRESS').length;
    const resolved = tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length;
    const bugs = tickets.filter((t) => t.category === 'BUG').length;
    const features = tickets.filter((t) => t.category === 'FEATURE').length;
    return { total, open, inProgress, resolved, bugs, features };
  }, [tickets]);

  // Validation
  const validateForm = (data: { title: string }): boolean => {
    const errors: { title?: string } = {};
    if (!data.title || data.title.trim() === '') {
      errors.title = 'Tiêu đề không được để trống';
    } else if (data.title.trim().length < 3) {
      errors.title = 'Tiêu đề phải có ít nhất 3 ký tự';
    } else if (data.title.trim().length > 100) {
      errors.title = 'Tiêu đề không được vượt quá 100 ký tự';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Create Ticket
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm(formData)) return;

    try {
      const created = await createTicket({
        ...formData,
        title: formData.title.trim(),
        description: formData.description?.trim() || null,
        assignee: formData.assignee?.trim() || null,
      });
      setTickets((prev) => [created, ...prev]);
      setIsCreateOpen(false);
      setFormData({
        title: '',
        description: '',
        category: 'BUG',
        status: 'OPEN',
        priority: 'MEDIUM',
        assignee: 'Ngô Sỹ Gia',
      });
      setFormErrors({});
      notifySuccess(`Đã tạo Ticket #${created.id} thành công!`);
    } catch (err: any) {
      setApiError(err.message || 'Không thể tạo ticket');
    }
  };

  // Quick Status Transition
  const handleQuickStatusChange = async (ticket: Ticket, newStatus: TicketStatus) => {
    try {
      const updated = await updateTicket(ticket.id, { status: newStatus });
      setTickets((prev) => prev.map((t) => (t.id === ticket.id ? updated : t)));
      notifySuccess(`Ticket #${ticket.id} đã chuyển sang trạng thái: ${newStatus}`);
    } catch (err: any) {
      setApiError(err.message || 'Không thể cập nhật trạng thái');
    }
  };

  // Edit Ticket Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;
    if (!validateForm(editingTicket)) return;

    try {
      const updated = await updateTicket(editingTicket.id, {
        title: editingTicket.title.trim(),
        description: editingTicket.description?.trim() || null,
        category: editingTicket.category,
        status: editingTicket.status,
        priority: editingTicket.priority,
        assignee: editingTicket.assignee?.trim() || null,
      });
      setTickets((prev) => prev.map((t) => (t.id === editingTicket.id ? updated : t)));
      setEditingTicket(null);
      setFormErrors({});
      notifySuccess(`Cập nhật Ticket #${updated.id} thành công!`);
    } catch (err: any) {
      setApiError(err.message || 'Không thể cập nhật ticket');
    }
  };

  // Delete Ticket
  const handleDelete = async (id: number, title: string) => {
    const confirmed = window.confirm(`Bạn có chắc chắn muốn xóa Ticket #${id}: "${title}"?`);
    if (!confirmed) return;

    try {
      await deleteTicket(id);
      setTickets((prev) => prev.filter((t) => t.id !== id));
      notifySuccess(`Đã xóa vĩnh viễn Ticket #${id}`);
    } catch (err: any) {
      setApiError(err.message || 'Không thể xóa ticket');
    }
  };

  // Helper Badge Colors
  const getCategoryBadge = (cat: TicketCategory) => {
    switch (cat) {
      case 'BUG':
        return <span className="badge badge-bug">🐞 BUG</span>;
      case 'FEATURE':
        return <span className="badge badge-feature">✨ FEATURE</span>;
      case 'TASK':
        return <span className="badge badge-task">📋 TASK</span>;
      case 'IMPROVEMENT':
        return <span className="badge badge-improvement">⚡ IMPROVEMENT</span>;
    }
  };

  const getStatusBadgeClass = (st: TicketStatus) => {
    switch (st) {
      case 'OPEN':
        return 'status-open';
      case 'IN_PROGRESS':
        return 'status-in-progress';
      case 'RESOLVED':
        return 'status-resolved';
      case 'CLOSED':
        return 'status-closed';
    }
  };

  const getPriorityBadge = (p: TicketPriority) => {
    switch (p) {
      case 'CRITICAL':
        return <span className="priority-critical">🔥 CRITICAL</span>;
      case 'HIGH':
        return <span className="priority-high">🔺 HIGH</span>;
      case 'MEDIUM':
        return <span className="priority-medium">🟡 MEDIUM</span>;
      case 'LOW':
        return <span className="priority-low">🟢 LOW</span>;
    }
  };

  return (
    <div className="app-container">
      {/* Top Header */}
      <header className="app-header">
        <div className="header-brand">
          <div className="logo-icon">⚡</div>
          <div>
            <h1>IssuePulse</h1>
            <p className="subtitle">Student Team Issue & Feature Tracker • Ngô Sỹ Gia (AISD Lab 02)</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setIsCreateOpen(true)}>
            + Tạo Ticket Mới
          </button>
        </div>
      </header>

      {/* Notifications */}
      {successMsg && (
        <div className="alert alert-success">
          <span>✅ {successMsg}</span>
          <button onClick={() => setSuccessMsg(null)}>✕</button>
        </div>
      )}
      {apiError && (
        <div className="alert alert-error">
          <span>⚠️ {apiError}</span>
          <button onClick={() => setApiError(null)}>✕</button>
        </div>
      )}

      {/* Summary Metrics (US-04) */}
      <section className="metrics-grid">
        <div className="metric-card card-total">
          <div className="metric-title">Tổng số Ticket</div>
          <div className="metric-value">{metrics.total}</div>
          <div className="metric-desc">Tất cả vấn đề trong nhóm</div>
        </div>
        <div className="metric-card card-open">
          <div className="metric-title">Chờ xử lý (OPEN)</div>
          <div className="metric-value">{metrics.open}</div>
          <div className="metric-desc">Cần phân công giải quyết</div>
        </div>
        <div className="metric-card card-progress">
          <div className="metric-title">Đang làm (IN PROGRESS)</div>
          <div className="metric-value">{metrics.inProgress}</div>
          <div className="metric-desc">Đang trong tiến trình sprint</div>
        </div>
        <div className="metric-card card-resolved">
          <div className="metric-title">Đã xong (RESOLVED)</div>
          <div className="metric-value">{metrics.resolved}</div>
          <div className="metric-desc">Đã kiểm thử & đóng</div>
        </div>
        <div className="metric-card card-bugs">
          <div className="metric-title">Lỗi & Tính năng</div>
          <div className="metric-value">
            {metrics.bugs} <span className="sub-val">Bugs</span> / {metrics.features} <span className="sub-val">Feats</span>
          </div>
          <div className="metric-desc">Phân loại kỹ thuật chính</div>
        </div>
      </section>

      {/* Filter and Search Bar (US-02) */}
      <section className="filter-panel">
        <form onSubmit={handleSearchSubmit} className="search-form">
          <input
            type="text"
            className="input-search"
            placeholder="🔍 Tìm kiếm theo tiêu đề hoặc mô tả..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary">
            Tìm
          </button>
        </form>

        <div className="filter-controls">
          <div className="select-group">
            <label>Phân loại:</label>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="ALL">Tất cả loại</option>
              <option value="BUG">🐞 Bug</option>
              <option value="FEATURE">✨ Feature</option>
              <option value="TASK">📋 Task</option>
              <option value="IMPROVEMENT">⚡ Improvement</option>
            </select>
          </div>

          <div className="select-group">
            <label>Trạng thái:</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">Tất cả trạng thái</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>

          <div className="select-group">
            <label>Độ ưu tiên:</label>
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
              <option value="ALL">Tất cả ưu tiên</option>
              <option value="CRITICAL">🔥 Critical</option>
              <option value="HIGH">🔺 High</option>
              <option value="MEDIUM">🟡 Medium</option>
              <option value="LOW">🟢 Low</option>
            </select>
          </div>

          <button className="btn btn-outline" onClick={() => { setSearchTerm(''); setStatusFilter('ALL'); setCategoryFilter('ALL'); setPriorityFilter('ALL'); loadTickets(); }}>
            Đặt lại
          </button>
        </div>
      </section>

      {/* Ticket List Table (US-01, US-03) */}
      <main className="table-wrapper">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Đang tải danh sách Ticket...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>Không tìm thấy Ticket nào</h3>
            <p>Hãy thử thay đổi bộ lọc hoặc bấm nút "+ Tạo Ticket Mới" để thêm công việc đầu tiên.</p>
          </div>
        ) : (
          <table className="tickets-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>ID</th>
                <th>Tiêu đề & Nội dung</th>
                <th style={{ width: '130px' }}>Phân loại</th>
                <th style={{ width: '150px' }}>Trạng thái (Nhanh)</th>
                <th style={{ width: '110px' }}>Độ ưu tiên</th>
                <th style={{ width: '130px' }}>Người thực hiện</th>
                <th style={{ width: '120px' }}>Cập nhật</th>
                <th style={{ width: '130px', textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="ticket-row">
                  <td className="ticket-id">#{ticket.id}</td>
                  <td className="ticket-main">
                    <div className="ticket-title">{ticket.title}</div>
                    {ticket.description && <div className="ticket-desc">{ticket.description}</div>}
                  </td>
                  <td>{getCategoryBadge(ticket.category)}</td>
                  <td>
                    {/* Quick Status Dropdown (US-03) */}
                    <select
                      className={`status-select ${getStatusBadgeClass(ticket.status)}`}
                      value={ticket.status}
                      onChange={(e) => handleQuickStatusChange(ticket, e.target.value as TicketStatus)}
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="IN_PROGRESS">IN PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </td>
                  <td>{getPriorityBadge(ticket.priority)}</td>
                  <td className="ticket-assignee">
                    {ticket.assignee ? (
                      <span className="assignee-tag">👤 {ticket.assignee}</span>
                    ) : (
                      <span className="unassigned">—</span>
                    )}
                  </td>
                  <td className="ticket-time">
                    {new Date(ticket.updatedAt).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    {new Date(ticket.updatedAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="ticket-actions">
                    <button
                      className="btn-action btn-edit"
                      onClick={() => {
                        setEditingTicket(ticket);
                        setFormErrors({});
                      }}
                      title="Chỉnh sửa ticket"
                    >
                      ✏️ Sửa
                    </button>
                    <button
                      className="btn-action btn-delete"
                      onClick={() => handleDelete(ticket.id, ticket.title)}
                      title="Xóa ticket"
                    >
                      🗑️ Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>

      {/* Modal Tạo Ticket Mới (US-01, US-05) */}
      {isCreateOpen && (
        <div className="modal-overlay" onClick={() => setIsCreateOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>+ Thêm Ticket Mới vào IssuePulse</h2>
              <button className="btn-close" onClick={() => setIsCreateOpen(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="modal-body">
              <div className="form-group">
                <label>
                  Tiêu đề Ticket <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className={`form-control ${formErrors.title ? 'is-invalid' : ''}`}
                  placeholder="Ví dụ: Fix lỗi crash khi submit form thanh toán"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
                {formErrors.title && <div className="error-text">{formErrors.title}</div>}
              </div>

              <div className="form-group">
                <label>Mô tả chi tiết & Bước tái hiện</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Nhập chi tiết các bước xảy ra lỗi hoặc đặc tả tính năng..."
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group col">
                  <label>Phân loại</label>
                  <select
                    className="form-control"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as TicketCategory })}
                  >
                    <option value="BUG">🐞 BUG (Lỗi)</option>
                    <option value="FEATURE">✨ FEATURE (Tính năng)</option>
                    <option value="TASK">📋 TASK (Nhiệm vụ)</option>
                    <option value="IMPROVEMENT">⚡ IMPROVEMENT (Cải tiến)</option>
                  </select>
                </div>

                <div className="form-group col">
                  <label>Độ ưu tiên</label>
                  <select
                    className="form-control"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as TicketPriority })}
                  >
                    <option value="CRITICAL">🔥 CRITICAL</option>
                    <option value="HIGH">🔺 HIGH</option>
                    <option value="MEDIUM">🟡 MEDIUM</option>
                    <option value="LOW">🟢 LOW</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group col">
                  <label>Trạng thái ban đầu</label>
                  <select
                    className="form-control"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as TicketStatus })}
                  >
                    <option value="OPEN">OPEN (Chờ mở)</option>
                    <option value="IN_PROGRESS">IN PROGRESS (Đang làm)</option>
                    <option value="RESOLVED">RESOLVED (Đã fix)</option>
                    <option value="CLOSED">CLOSED (Đóng)</option>
                  </select>
                </div>

                <div className="form-group col">
                  <label>Người thực hiện (Assignee)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Tên sinh viên nhận việc..."
                    value={formData.assignee || ''}
                    onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setIsCreateOpen(false)}>
                  Hủy bỏ
                </button>
                <button type="submit" className="btn btn-primary">
                  Tạo Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Sửa Ticket (US-01, US-05) */}
      {editingTicket && (
        <div className="modal-overlay" onClick={() => setEditingTicket(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Chỉnh sửa Ticket #{editingTicket.id}</h2>
              <button className="btn-close" onClick={() => setEditingTicket(null)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="modal-body">
              <div className="form-group">
                <label>
                  Tiêu đề Ticket <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className={`form-control ${formErrors.title ? 'is-invalid' : ''}`}
                  value={editingTicket.title}
                  onChange={(e) => setEditingTicket({ ...editingTicket, title: e.target.value })}
                />
                {formErrors.title && <div className="error-text">{formErrors.title}</div>}
              </div>

              <div className="form-group">
                <label>Mô tả chi tiết</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={editingTicket.description || ''}
                  onChange={(e) => setEditingTicket({ ...editingTicket, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group col">
                  <label>Phân loại</label>
                  <select
                    className="form-control"
                    value={editingTicket.category}
                    onChange={(e) =>
                      setEditingTicket({ ...editingTicket, category: e.target.value as TicketCategory })
                    }
                  >
                    <option value="BUG">🐞 BUG (Lỗi)</option>
                    <option value="FEATURE">✨ FEATURE (Tính năng)</option>
                    <option value="TASK">📋 TASK (Nhiệm vụ)</option>
                    <option value="IMPROVEMENT">⚡ IMPROVEMENT (Cải tiến)</option>
                  </select>
                </div>

                <div className="form-group col">
                  <label>Độ ưu tiên</label>
                  <select
                    className="form-control"
                    value={editingTicket.priority}
                    onChange={(e) =>
                      setEditingTicket({ ...editingTicket, priority: e.target.value as TicketPriority })
                    }
                  >
                    <option value="CRITICAL">🔥 CRITICAL</option>
                    <option value="HIGH">🔺 HIGH</option>
                    <option value="MEDIUM">🟡 MEDIUM</option>
                    <option value="LOW">🟢 LOW</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group col">
                  <label>Trạng thái</label>
                  <select
                    className="form-control"
                    value={editingTicket.status}
                    onChange={(e) =>
                      setEditingTicket({ ...editingTicket, status: e.target.value as TicketStatus })
                    }
                  >
                    <option value="OPEN">OPEN (Chờ mở)</option>
                    <option value="IN_PROGRESS">IN PROGRESS (Đang làm)</option>
                    <option value="RESOLVED">RESOLVED (Đã fix)</option>
                    <option value="CLOSED">CLOSED (Đóng)</option>
                  </select>
                </div>

                <div className="form-group col">
                  <label>Người thực hiện (Assignee)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingTicket.assignee || ''}
                    onChange={(e) => setEditingTicket({ ...editingTicket, assignee: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setEditingTicket(null)}>
                  Hủy bỏ
                </button>
                <button type="submit" className="btn btn-primary">
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketManager;
