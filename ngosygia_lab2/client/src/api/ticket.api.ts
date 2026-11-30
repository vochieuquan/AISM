export type TicketCategory = 'BUG' | 'FEATURE' | 'TASK' | 'IMPROVEMENT';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Ticket {
  id: number;
  title: string;
  description: string | null;
  category: TicketCategory;
  status: TicketStatus;
  priority: TicketPriority;
  assignee: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketInput {
  title: string;
  description?: string | null;
  category: TicketCategory;
  status: TicketStatus;
  priority: TicketPriority;
  assignee?: string | null;
}

export interface UpdateTicketInput {
  title?: string;
  description?: string | null;
  category?: TicketCategory;
  status?: TicketStatus;
  priority?: TicketPriority;
  assignee?: string | null;
}

export interface FilterParams {
  status?: string;
  category?: string;
  priority?: string;
  search?: string;
}

const BASE_URL = '/api/tickets';

export async function fetchTickets(filters?: FilterParams): Promise<Ticket[]> {
  const queryParams = new URLSearchParams();
  if (filters?.status && filters.status !== 'ALL') queryParams.append('status', filters.status);
  if (filters?.category && filters.category !== 'ALL') queryParams.append('category', filters.category);
  if (filters?.priority && filters.priority !== 'ALL') queryParams.append('priority', filters.priority);
  if (filters?.search && filters.search.trim()) queryParams.append('search', filters.search.trim());

  const url = queryParams.toString() ? `${BASE_URL}?${queryParams.toString()}` : BASE_URL;
  const res = await fetch(url);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error ${res.status}`);
  }
  return res.json();
}

export async function fetchTicketById(id: number): Promise<Ticket> {
  const res = await fetch(`${BASE_URL}/${id}`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Không tìm thấy Ticket #${id}`);
  }
  return res.json();
}

export async function createTicket(ticketData: CreateTicketInput): Promise<Ticket> {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ticketData),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Không thể tạo Ticket (${res.status})`);
  }
  return res.json();
}

export async function updateTicket(id: number, ticketData: UpdateTicketInput): Promise<Ticket> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ticketData),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Không thể cập nhật Ticket #${id}`);
  }
  return res.json();
}

export async function deleteTicket(id: number): Promise<{ message: string; id: number }> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Không thể xóa Ticket #${id}`);
  }
  return res.json();
}
