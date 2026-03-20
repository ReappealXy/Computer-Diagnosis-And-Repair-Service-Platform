export type TicketStatus = "pending" | "in_progress" | "completed";

export type ResolutionMethod = "online" | "offline" | "flexible";

export interface TicketMessage {
  id: string;
  ticketId: string;
  sender: "user" | "admin";
  senderName: string;
  content: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  userId?: string; // 关联用户
  // 用户信息
  name: string;
  studentId?: string;
  contactType?: "phone" | "wechat";
  contact: string;
  dormitory: string;
  // 电脑信息
  brand: string;
  model: string;
  os: string;
  // 问题
  description: string;
  images: string[];
  resolutionMethod: ResolutionMethod;
  // 状态
  status: TicketStatus;
  assignee?: string;
  // 时间
  createdAt: string;
  updatedAt: string;
  // 留言
  messages: TicketMessage[];
}

export type AdminRole = "super_admin" | "technician";

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  role: AdminRole;
  phone?: string;
  specialties?: string[];
}

export interface User {
  id: string;
  username: string;
  name: string;
  studentId: string;
  phone?: string;
  wechat?: string;
}

export type AnnouncementCategory = "notice" | "knowledge";

export interface Announcement {
  id: string;
  title: string;
  content: string;
  summary?: string;
  category: AnnouncementCategory;
  priority: "normal" | "important" | "urgent";
  publishedBy: string;
  createdAt: string;
  pinned: boolean;
  tags?: string[];
}
