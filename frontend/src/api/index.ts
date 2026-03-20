/**
 * API 服务层 — 统一封装所有后端请求
 * 后端只需按照 api-doc.md 实现对应 REST API 即可完成对接
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

// ============= 通用 Result 类型 =============

interface Result<T = any> {
  code: number;
  message: string;
  data: T;
}

async function request<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<Result<T>> {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> || {}),
  };

  const res = await fetch(`${BASE_URL}${url}`, { ...options, headers });
  const json: Result<T> = await res.json();

  if (json.code !== 200) {
    throw new Error(json.message || "请求失败");
  }
  return json;
}

// ============= 类型（与后端字段对齐） =============

export type TicketStatus = "pending" | "in_progress" | "completed";
export type ResolutionMethod = "online" | "offline" | "flexible";
export type AdminRole = "super_admin" | "technician";
export type AnnouncementCategory = "notice" | "knowledge";
export type AnnouncementPriority = "normal" | "important" | "urgent";

export interface User {
  id: number;
  username: string;
  name: string;
  studentId: string;
  phone?: string;
  wechat?: string;
}

export interface AdminUser {
  id: number;
  username: string;
  name: string;
  role: AdminRole;
  phone?: string;
  specialties?: string[];
}

export interface TicketMessage {
  id: number;
  ticketId: string;
  sender: "user" | "admin";
  senderName: string;
  content: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  userId?: number;
  name: string;
  studentId?: string;
  contactType?: "phone" | "wechat";
  contact: string;
  dormitory: string;
  brand: string;
  model: string;
  os: string;
  description: string;
  images: string[];
  resolutionMethod: ResolutionMethod;
  status: TicketStatus;
  assignee?: string;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  summary?: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  publishedBy: string;
  createdAt: string;
  pinned: boolean;
  tags?: string[];
}

// ============= 认证 =============

export const authApi = {
  login: (username: string, password: string) =>
    request<{ user: User; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  register: (data: { name: string; studentId: string; username: string; password: string; phone?: string; wechat?: string }) =>
    request<{ user: User; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  adminLogin: (username: string, password: string) =>
    request<{ admin: AdminUser; token: string }>("/auth/admin/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  getCurrentUser: () => request<User>("/auth/me"),

  logout: () => request<null>("/auth/logout", { method: "POST" }),
};

// ============= 工单 =============

export const ticketApi = {
  getAll: (params?: { status?: TicketStatus; search?: string; page?: number; pageSize?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.search) query.set("search", params.search);
    if (params?.page) query.set("page", String(params.page));
    if (params?.pageSize) query.set("pageSize", String(params.pageSize));
    return request<{ list: Ticket[]; total: number }>(`/tickets?${query}`);
  },

  getById: (id: string) => request<Ticket>(`/tickets/${id}`),

  getUserTickets: () => request<Ticket[]>("/tickets/mine"),

  create: (data: {
    name: string; studentId?: string; contactType?: "phone" | "wechat"; contact: string;
    dormitory: string; brand: string; model: string; os: string;
    description: string; images: string[]; resolutionMethod: ResolutionMethod;
  }) =>
    request<Ticket>("/tickets", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: { status?: TicketStatus; assignee?: string }) =>
    request<Ticket>(`/tickets/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  addMessage: (ticketId: string, data: { content: string }) =>
    request<TicketMessage>(`/tickets/${ticketId}/messages`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ============= 用户管理 =============

export const userApi = {
  getAll: () => request<User[]>("/users"),

  create: (data: { username: string; name: string; studentId: string; password: string; phone?: string; wechat?: string }) =>
    request<User>("/users", { method: "POST", body: JSON.stringify(data) }),

  update: (id: number, data: Partial<User>) =>
    request<User>(`/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  delete: (id: number) => request<null>(`/users/${id}`, { method: "DELETE" }),

  resetPassword: (id: number, newPassword: string) =>
    request<null>(`/users/${id}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ newPassword }),
    }),

  promote: (id: number) =>
    request<AdminUser>(`/users/${id}/promote`, { method: "POST" }),
};

// ============= 管理员 =============

export const adminApi = {
  getAll: () => request<AdminUser[]>("/admins"),

  getTechnicians: () => request<AdminUser[]>("/admins/technicians"),

  getByName: (name: string) =>
    request<AdminUser>(`/admins/by-name/${encodeURIComponent(name)}`),

  create: (data: { username: string; name: string; password: string; phone?: string; specialties?: string[] }) =>
    request<AdminUser>("/admins", { method: "POST", body: JSON.stringify(data) }),

  update: (id: number, data: Partial<AdminUser>) =>
    request<AdminUser>(`/admins/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  delete: (id: number) => request<null>(`/admins/${id}`, { method: "DELETE" }),

  resetPassword: (id: number, newPassword: string) =>
    request<null>(`/admins/${id}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ newPassword }),
    }),
};

// ============= 公告 =============

export const announcementApi = {
  getAll: (params?: { category?: AnnouncementCategory; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.category) query.set("category", params.category);
    if (params?.search) query.set("search", params.search);
    return request<Announcement[]>(`/announcements?${query}`);
  },

  getById: (id: number) => request<Announcement>(`/announcements/${id}`),

  create: (data: {
    title: string; content: string; summary?: string;
    category: AnnouncementCategory; priority: AnnouncementPriority;
    tags?: string[];
  }) =>
    request<Announcement>("/announcements", { method: "POST", body: JSON.stringify(data) }),

  update: (id: number, data: Partial<Announcement>) =>
    request<Announcement>(`/announcements/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  delete: (id: number) => request<null>(`/announcements/${id}`, { method: "DELETE" }),

  togglePin: (id: number) =>
    request<Announcement>(`/announcements/${id}/toggle-pin`, { method: "POST" }),
};

// ============= 统计 =============

export const statsApi = {
  getOverview: () =>
    request<{
      total: number; pending: number; inProgress: number;
      completed: number; completionRate: number; avgResponseHours: number;
    }>("/stats/overview"),

  getWeekTrend: () =>
    request<Array<{ date: string; newCount: number; completedCount: number }>>("/stats/week-trend"),

  getTechWorkload: () =>
    request<Array<{
      name: string; total: number; pending: number;
      inProgress: number; completed: number;
    }>>("/stats/tech-workload"),
};
