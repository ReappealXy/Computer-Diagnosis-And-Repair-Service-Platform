import { Ticket, AdminUser, TicketMessage, User, Announcement } from "@/types/ticket";

export const mockAdmins: AdminUser[] = [
  { id: "a1", username: "admin", name: "张管理", role: "super_admin", phone: "13900000001", specialties: ["全局管理"] },
  { id: "a2", username: "tech1", name: "李技术", role: "technician", phone: "13900000002", specialties: ["软件调试", "系统维护"] },
  { id: "a3", username: "tech2", name: "王技术", role: "technician", phone: "13900000003", specialties: ["硬件维修", "清灰换硅脂"] },
];

let adminList = [...mockAdmins];

export const getAdmins = () => [...adminList];
export const getAdminById = (id: string) => adminList.find((a) => a.id === id);
export const addAdmin = (admin: AdminUser) => { adminList = [admin, ...adminList]; return admin; };
export const updateAdminUser = (id: string, updates: Partial<AdminUser>) => {
  adminList = adminList.map((a) => (a.id === id ? { ...a, ...updates } : a));
  return getAdminById(id);
};
export const deleteAdminUser = (id: string) => { adminList = adminList.filter((a) => a.id !== id); };
export const getTechnicians = () => adminList.filter((a) => a.role === "technician");
export const getAdminByName = (name: string) => adminList.find((a) => a.name === name);

export const mockUsers: User[] = [
  { id: "u1", username: "liutongxue", name: "刘同学", studentId: "20220114001", phone: "13800138001" },
  { id: "u2", username: "chentongxue", name: "陈同学", studentId: "20220114002", wechat: "wxid_chen123" },
  { id: "u3", username: "zhaotongxue", name: "赵同学", studentId: "20220114003", phone: "15900159003" },
];

let userList = [...mockUsers];

export const getUsers = () => [...userList];
export const getUserById = (id: string) => userList.find((u) => u.id === id);
export const addUser = (user: User) => { userList = [user, ...userList]; return user; };
export const updateUser = (id: string, updates: Partial<User>) => {
  userList = userList.map((u) => (u.id === id ? { ...u, ...updates } : u));
  return getUserById(id);
};
export const deleteUser = (id: string) => { userList = userList.filter((u) => u.id !== id); };
export const promoteToTechnician = (userId: string) => {
  const user = userList.find((u) => u.id === userId);
  if (!user) return;
  // Remove from user list, add to admin list as technician
  userList = userList.filter((u) => u.id !== userId);
  const newAdmin: AdminUser = { id: `a${Date.now()}`, username: user.username, name: user.name, role: "technician", phone: user.phone };
  adminList = [newAdmin, ...adminList];
  return newAdmin;
};

export const mockTickets: Ticket[] = [
  {
    id: "WD20260301001", userId: "u1", name: "刘同学", studentId: "20220114001", contactType: "phone",
    contact: "13800138001", dormitory: "慧园二舍512", brand: "联想", model: "小新Pro 16", os: "Windows 11",
    description: "电脑开机后蓝屏，错误代码CRITICAL_PROCESS_DIED，重启后仍然出现。",
    images: [], resolutionMethod: "offline", status: "pending",
    createdAt: "2026-03-15T10:30:00Z", updatedAt: "2026-03-15T10:30:00Z", messages: [],
  },
  {
    id: "WD20260301002", userId: "u2", name: "陈同学", studentId: "20220114002", contactType: "wechat",
    contact: "wxid_chen123", dormitory: "慧园三舍203", brand: "苹果", model: "MacBook Air M2", os: "macOS",
    description: "Safari浏览器经常闪退，已尝试重新安装但问题依旧。系统版本为最新。",
    images: [], resolutionMethod: "online", status: "in_progress", assignee: "李技术",
    createdAt: "2026-03-14T14:20:00Z", updatedAt: "2026-03-16T09:00:00Z",
    messages: [
      { id: "m1", ticketId: "WD20260301002", sender: "admin", senderName: "李技术", content: "你好，请问可以远程连接看一下吗？方便的话加我微信 tech_li", createdAt: "2026-03-16T09:00:00Z" },
      { id: "m2", ticketId: "WD20260301002", sender: "user", senderName: "陈同学", content: "好的，已经加了，随时可以远程。", createdAt: "2026-03-16T09:30:00Z" },
    ],
  },
  {
    id: "WD20260301003", userId: "u3", name: "赵同学", studentId: "20220114003", contactType: "phone",
    contact: "15900159003", dormitory: "慧园一舍108", brand: "戴尔", model: "灵越 15", os: "Windows 10",
    description: "电脑运行速度非常慢，开机需要5分钟以上，打开软件也很卡顿。",
    images: [], resolutionMethod: "flexible", status: "completed", assignee: "张管理",
    createdAt: "2026-03-10T08:00:00Z", updatedAt: "2026-03-12T16:00:00Z",
    messages: [
      { id: "m3", ticketId: "WD20260301003", sender: "admin", senderName: "张管理", content: "已检查，硬盘老化严重，建议更换SSD，已帮你清理系统垃圾并优化启动项。", createdAt: "2026-03-12T16:00:00Z" },
    ],
  },
  {
    id: "WD20260301004", userId: "u1", name: "刘同学", studentId: "20220114001", contactType: "phone",
    contact: "13800138001", dormitory: "慧园二舍512", brand: "华硕", model: "天选3", os: "Windows 11",
    description: "玩游戏时频繁死机，温度很高，风扇声音很大。",
    images: [], resolutionMethod: "offline", status: "pending",
    createdAt: "2026-03-17T20:15:00Z", updatedAt: "2026-03-17T20:15:00Z", messages: [],
  },
  {
    id: "WD20260301005", userId: "u2", name: "陈同学", studentId: "20220114002", contactType: "wechat",
    contact: "wxid_chen123", dormitory: "慧园三舍203", brand: "惠普", model: "暗影精灵8", os: "Windows 11",
    description: "WiFi经常断连，其他设备正常，已重装网卡驱动但没效果。",
    images: [], resolutionMethod: "online", status: "in_progress", assignee: "王技术",
    createdAt: "2026-03-16T11:00:00Z", updatedAt: "2026-03-17T14:00:00Z",
    messages: [
      { id: "m4", ticketId: "WD20260301005", sender: "admin", senderName: "王技术", content: "请打开设备管理器截图发一下网卡信息。", createdAt: "2026-03-17T14:00:00Z" },
    ],
  },
];

let tickets = [...mockTickets];
let currentUser: User | null = null;

// Announcements
let announcements: Announcement[] = [
  {
    id: "ann1", title: "🎉 电脑义诊活动正式启动！", content: "计算机工程学院电脑义诊志愿服务平台已上线，欢迎全校同学提交维修工单，我们将在24小时内响应处理。服务完全免费！\n\n我们的志愿者团队由计算机工程学院的同学们组成，具备专业的硬件维修和软件调试能力。无论是系统崩溃、病毒清理、驱动安装还是硬件故障，都可以通过平台提交工单获取帮助。\n\n服务时间：周一至周五 9:00-21:00，周末 14:00-18:00",
    summary: "平台已上线，欢迎提交维修工单，24小时内响应，完全免费！",
    category: "notice", priority: "important", publishedBy: "张管理", createdAt: "2026-03-01T08:00:00Z", pinned: true, tags: ["活动", "公告"],
  },
  {
    id: "ann2", title: "⏰ 本周服务时间调整通知", content: "因期中考试，本周（3月18日-3月22日）线下上门服务时间调整为每天14:00-18:00，线上远程服务不受影响。\n\n请需要线下服务的同学合理安排时间，如有紧急问题可优先选择线上远程方式。",
    summary: "本周线下服务时间调整为14:00-18:00，线上不受影响。",
    category: "notice", priority: "normal", publishedBy: "李技术", createdAt: "2026-03-17T10:00:00Z", pinned: false, tags: ["通知"],
  },
  {
    id: "ann3", title: "⚠️ 近期勒索病毒预警", content: "近期校园网内发现勒索病毒传播，请同学们注意：\n\n1. 及时更新系统补丁，开启Windows Update自动更新\n2. 不要打开陌生邮件附件，尤其是.exe、.bat等可执行文件\n3. 重要文件请做好备份，建议使用U盘或云盘\n4. 安装正版杀毒软件并保持更新\n\n如已中招请立即断网并提交工单，我们会第一时间协助处理。",
    summary: "校园网内发现勒索病毒，请注意防范！",
    category: "notice", priority: "urgent", publishedBy: "张管理", createdAt: "2026-03-18T09:00:00Z", pinned: true, tags: ["安全", "紧急"],
  },
  {
    id: "ann4", title: "💡 如何给笔记本清灰延长寿命", content: "笔记本电脑使用一段时间后，内部会积累大量灰尘，导致散热效果下降，出现卡顿、死机甚至蓝屏等问题。定期清灰是维护电脑的重要手段。\n\n## 准备工具\n- 十字螺丝刀（建议使用精密螺丝刀套装）\n- 压缩空气罐或小型吹风机\n- 导热硅脂（推荐信越7921或利民TF7）\n- 防静电手套\n\n## 清灰步骤\n1. 关机并断开电源，取下电池（如可拆卸）\n2. 拆下后盖螺丝，小心取下后盖\n3. 用压缩空气吹掉散热器和风扇上的灰尘\n4. 如果需要更换硅脂，擦掉旧硅脂后均匀涂抹新的\n5. 按相反顺序装回\n\n⚠️ 注意：如果你不确定自己能否操作，可以提交工单让我们帮你处理！",
    summary: "教你如何给笔记本清灰，延长电脑使用寿命。",
    category: "knowledge", priority: "normal", publishedBy: "王技术", createdAt: "2026-03-15T14:00:00Z", pinned: false, tags: ["硬件", "维护"],
  },
  {
    id: "ann5", title: "🛡️ Windows电脑安全防护指南", content: "作为大学生，电脑安全非常重要。以下是一些实用的安全防护建议：\n\n## 1. 系统更新\n保持Windows系统更新是最基本的安全措施。打开设置→Windows Update，开启自动更新。\n\n## 2. 杀毒软件\nWindows 11/10自带的Windows Defender已经足够日常使用，不需要额外安装第三方杀毒软件。\n\n## 3. 浏览器安全\n- 不要随意下载不明来源的软件\n- 认准官网下载\n- 安装uBlock Origin等广告拦截插件\n\n## 4. 密码管理\n- 不要在多个网站使用相同密码\n- 使用密码管理器（如Bitwarden）\n- 开启两步验证\n\n## 5. 数据备份\n重要文件定期备份到云盘或移动硬盘。",
    summary: "实用的Windows电脑安全防护建议，保护你的数据安全。",
    category: "knowledge", priority: "normal", publishedBy: "张管理", createdAt: "2026-03-12T10:00:00Z", pinned: false, tags: ["安全", "教程"],
  },
  {
    id: "ann6", title: "🔧 常见蓝屏错误代码及解决方法", content: "蓝屏（BSOD）是Windows系统常见问题，以下是几种常见错误代码及解决方法：\n\n## CRITICAL_PROCESS_DIED\n系统关键进程异常终止。\n- 尝试安全模式启动\n- 运行sfc /scannow修复系统文件\n- 检查最近安装的软件或驱动\n\n## IRQL_NOT_LESS_OR_EQUAL\n通常由驱动程序问题引起。\n- 更新或回滚最近安装的驱动\n- 检查内存条是否松动\n\n## KERNEL_DATA_INPAGE_ERROR\n硬盘读写错误。\n- 检查硬盘健康状态（使用CrystalDiskInfo）\n- 运行chkdsk /f /r修复磁盘\n\n## PAGE_FAULT_IN_NONPAGED_AREA\n内存访问异常。\n- 运行Windows内存诊断工具\n- 清理或更换内存条\n\n如果以上方法都无法解决，请提交工单，我们来帮你！",
    summary: "常见蓝屏错误代码速查和自助解决方法。",
    category: "knowledge", priority: "normal", publishedBy: "李技术", createdAt: "2026-03-10T16:00:00Z", pinned: true, tags: ["系统", "故障排查"],
  },
];

export const getAnnouncements = () => [...announcements].sort((a, b) => {
  if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
});

export const getAnnouncementById = (id: string) => announcements.find((a) => a.id === id);


export const addAnnouncement = (ann: Announcement) => {
  announcements = [ann, ...announcements];
  return ann;
};

export const deleteAnnouncement = (id: string) => {
  announcements = announcements.filter((a) => a.id !== id);
};

export const updateAnnouncement = (id: string, updates: Partial<Announcement>) => {
  announcements = announcements.map((a) => (a.id === id ? { ...a, ...updates } : a));
};

// Auth
export const login = (username: string, password: string): User | null => {
  // Mock: password = "123456" for all users
  const user = userList.find((u) => u.username === username || u.studentId === username);
  if (user && password === "123456") {
    currentUser = user;
    localStorage.setItem("user", JSON.stringify(user));
    return user;
  }
  return null;
};

export const register = (data: { name: string; studentId: string; username: string; phone?: string; wechat?: string }): User => {
  const user: User = { id: `u${Date.now()}`, ...data };
  userList.push(user);
  currentUser = user;
  localStorage.setItem("user", JSON.stringify(user));
  return user;
};

export const getCurrentUser = (): User | null => {
  if (currentUser) return currentUser;
  const stored = localStorage.getItem("user");
  if (stored) { currentUser = JSON.parse(stored); return currentUser; }
  return null;
};

export const logout = () => {
  currentUser = null;
  localStorage.removeItem("user");
};

export const getUserTickets = (userId: string) => tickets.filter((t) => t.userId === userId);

export const getTickets = () => [...tickets];
export const getTicketById = (id: string) => tickets.find((t) => t.id === id);

export const addTicket = (ticket: Ticket) => {
  tickets = [ticket, ...tickets];
  return ticket;
};

export const updateTicket = (id: string, updates: Partial<Ticket>) => {
  tickets = tickets.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t));
  return getTicketById(id);
};

export const addMessage = (ticketId: string, message: TicketMessage) => {
  tickets = tickets.map((t) =>
    t.id === ticketId ? { ...t, messages: [...t.messages, message], updatedAt: new Date().toISOString() } : t
  );
  return getTicketById(ticketId);
};

export const generateTicketId = () => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = String(Math.floor(Math.random() * 1000)).padStart(3, "0");
  return `WD${dateStr}${rand}`;
};
