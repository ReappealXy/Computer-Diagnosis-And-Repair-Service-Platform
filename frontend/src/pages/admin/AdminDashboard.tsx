import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, ClipboardList, LogOut, Search, Filter, Megaphone, Plus, Trash2, Pin, PinOff, UserCog, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MarkdownEditor from "@/components/admin/MarkdownEditor";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@/components/ui/sidebar";
import { ticketApi, announcementApi } from "@/api";
import type { Ticket, TicketStatus, Announcement, AdminUser } from "@/api";
import AdminTicketDetail from "@/components/admin/AdminTicketDetail";
import AdminStats from "@/components/admin/AdminStats";
import StaffManagement from "@/components/admin/StaffManagement";
import collegeLogo from "@/assets/college-logo.jpg";

const statusMap = {
  pending: { label: "待处理", className: "bg-warning/10 text-warning border-warning/20" },
  in_progress: { label: "处理中", className: "bg-primary/10 text-primary border-primary/20" },
  completed: { label: "已完成", className: "bg-success/10 text-success border-success/20" },
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const adminStr = localStorage.getItem("admin");
  const admin: AdminUser | null = adminStr ? JSON.parse(adminStr) : null;
  const isSuperAdmin = admin?.role === "super_admin";

  const [activeView, setActiveView] = useState<"tickets" | "stats" | "announcements" | "staff">("tickets");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "all">("all");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  const [annList, setAnnList] = useState<Announcement[]>([]);
  const [showAnnForm, setShowAnnForm] = useState(false);
  const [annForm, setAnnForm] = useState({ title: "", content: "", priority: "normal" as "normal" | "important" | "urgent", category: "notice" as "notice" | "knowledge", tags: "" });

  const refreshTickets = () => {
    ticketApi.getAll({ pageSize: 1000 }).then((res) => setTickets(res.data.list)).catch(() => {});
  };
  const refreshAnnouncements = () => {
    announcementApi.getAll().then((res) => setAnnList(res.data)).catch(() => {});
  };

  useEffect(() => {
    if (!admin) { navigate("/admin/login"); return; }
    refreshTickets();
    refreshAnnouncements();
  }, []);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchesStatus = statusFilter === "all" || t.status === statusFilter;
      const matchesSearch = !searchQuery || t.id.toLowerCase().includes(searchQuery.toLowerCase()) || t.name.includes(searchQuery) || t.description.includes(searchQuery);
      return matchesStatus && matchesSearch;
    });
  }, [tickets, statusFilter, searchQuery]);

  const handleLogout = () => { localStorage.removeItem("admin"); localStorage.removeItem("token"); navigate("/admin/login"); };
  const selectedTicket = selectedTicketId ? tickets.find((t) => t.id === selectedTicketId) : null;

  const pendingCount = tickets.filter((t) => t.status === "pending").length;
  const inProgressCount = tickets.filter((t) => t.status === "in_progress").length;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <Sidebar>
          <SidebarContent>
            <SidebarGroup>
              <div className="flex items-center gap-2 px-2 py-3">
                <img src={collegeLogo} alt="Logo" className="w-8 h-8 rounded-full object-cover ring-1 ring-sidebar-border" />
                <SidebarGroupLabel className="text-sidebar-foreground font-semibold">义诊管理</SidebarGroupLabel>
              </div>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => { setActiveView("tickets"); setSelectedTicketId(null); }} isActive={activeView === "tickets"}>
                      <ClipboardList className="w-4 h-4 mr-2" />
                      <span>工单管理</span>
                      {pendingCount > 0 && <span className="ml-auto text-xs bg-warning/20 text-warning px-1.5 py-0.5 rounded-full">{pendingCount}</span>}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => { setActiveView("stats"); setSelectedTicketId(null); }} isActive={activeView === "stats"}>
                      <BarChart3 className="w-4 h-4 mr-2" />
                      <span>数据统计</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => { setActiveView("announcements"); setSelectedTicketId(null); }} isActive={activeView === "announcements"}>
                      <Megaphone className="w-4 h-4 mr-2" />
                      <span>公告管理</span>
                      <span className="ml-auto text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">{annList.length}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {isSuperAdmin && (
                    <SidebarMenuItem>
                      <SidebarMenuButton onClick={() => { setActiveView("staff"); setSelectedTicketId(null); }} isActive={activeView === "staff"}>
                        <UserCog className="w-4 h-4 mr-2" />
                        <span>人员管理</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup className="mt-auto">
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={handleLogout}>
                      <LogOut className="w-4 h-4 mr-2" /><span>退出登录</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center border-b border-border px-4 gap-4 bg-card/80 backdrop-blur-sm">
            <SidebarTrigger />
            <h2 className="font-semibold text-foreground font-display">
              {activeView === "tickets" ? (selectedTicket ? `工单 ${selectedTicket.id}` : "工单管理") : activeView === "stats" ? "数据统计" : activeView === "staff" ? "人员管理" : "公告管理"}
            </h2>
          </header>

          <main className="flex-1 p-6 overflow-auto bg-background relative">
            <div className="absolute inset-0 opacity-[0.01] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
            <div className="relative z-10">
              {activeView === "stats" && <AdminStats tickets={tickets} />}
              {activeView === "staff" && isSuperAdmin && <StaffManagement />}

              {activeView === "tickets" && !selectedTicket && (
                <div className="space-y-4">
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="grid grid-cols-3 gap-4 mb-6">
                    {[
                      { label: "待处理", count: pendingCount, color: "text-warning", bg: "bg-warning/10" },
                      { label: "处理中", count: inProgressCount, color: "text-primary", bg: "bg-primary/10" },
                      { label: "已完成", count: tickets.filter((t) => t.status === "completed").length, color: "text-success", bg: "bg-success/10" },
                    ].map((s, i) => (
                      <motion.div key={s.label} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} className={`p-4 rounded-2xl border border-border/60 ${s.bg} backdrop-blur-sm`}>
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                        <p className={`text-3xl font-bold ${s.color} mt-1`}>{s.count}</p>
                      </motion.div>
                    ))}
                  </motion.div>

                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="搜索工单号、姓名、描述..." className="pl-9 rounded-xl" />
                    </div>
                    <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as TicketStatus | "all")}>
                      <SelectTrigger className="w-full sm:w-40 rounded-xl"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">全部状态</SelectItem>
                        <SelectItem value="pending">待处理</SelectItem>
                        <SelectItem value="in_progress">处理中</SelectItem>
                        <SelectItem value="completed">已完成</SelectItem>
                      </SelectContent>
                    </Select>
                  </motion.div>

                  {(() => {
                    const totalPages = Math.ceil(filteredTickets.length / PAGE_SIZE);
                    const paginatedTickets = filteredTickets.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
                    return (
                      <>
                        <div className="space-y-3">
                          {paginatedTickets.length === 0 ? (
                            <div className="text-center py-16 text-muted-foreground">
                              <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                              <p>暂无工单</p>
                            </div>
                          ) : (
                            paginatedTickets.map((ticket, i) => (
                              <motion.div
                                key={ticket.id}
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.15 + i * 0.03 }}
                                onClick={() => setSelectedTicketId(ticket.id)}
                                className="group p-5 rounded-2xl border border-border/60 bg-card hover:shadow-lg hover:shadow-primary/5 hover:border-primary/20 cursor-pointer transition-all duration-200 relative overflow-hidden"
                              >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/[0.02] rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
                                <div className="relative flex items-start justify-between gap-4">
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 mb-1.5">
                                      <span className="font-mono text-sm font-medium text-foreground">{ticket.id}</span>
                                      <Badge variant="outline" className={`${statusMap[ticket.status].className} rounded-lg text-xs`}>{statusMap[ticket.status].label}</Badge>
                                    </div>
                                    <p className="text-sm text-foreground font-medium">{ticket.name} · {ticket.dormitory}</p>
                                    <p className="text-sm text-muted-foreground truncate mt-1">{ticket.description}</p>
                                  </div>
                                  <div className="text-xs text-muted-foreground whitespace-nowrap">{new Date(ticket.createdAt).toLocaleDateString("zh-CN")}</div>
                                </div>
                                {ticket.assignee && <p className="text-xs text-muted-foreground mt-2">处理人：<span className="text-primary">{ticket.assignee}</span></p>}
                              </motion.div>
                            ))
                          )}
                        </div>
                        {totalPages > 1 && (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between pt-2">
                            <p className="text-sm text-muted-foreground">
                              共 {filteredTickets.length} 条，第 {currentPage}/{totalPages} 页
                            </p>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm" className="rounded-xl" disabled={currentPage <= 1} onClick={() => setCurrentPage((p) => p - 1)}>
                                <ChevronLeft className="w-4 h-4 mr-1" /> 上一页
                              </Button>
                              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <Button key={page} variant={page === currentPage ? "default" : "outline"} size="sm" className="rounded-xl w-8 h-8 p-0" onClick={() => setCurrentPage(page)}>
                                  {page}
                                </Button>
                              ))}
                              <Button variant="outline" size="sm" className="rounded-xl" disabled={currentPage >= totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
                                下一页 <ChevronRight className="w-4 h-4 ml-1" />
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}

              {activeView === "tickets" && selectedTicket && (
                <AdminTicketDetail ticket={selectedTicket} onBack={() => setSelectedTicketId(null)} onUpdate={refreshTickets} />
              )}

              {activeView === "announcements" && (
                <div className="space-y-4">
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-foreground">公告列表</h3>
                    <Button onClick={() => setShowAnnForm(!showAnnForm)} className="rounded-xl" size="sm">
                      <Plus className="w-4 h-4 mr-1" /> 发布公告
                    </Button>
                  </motion.div>

                  {showAnnForm && (
                    <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="p-5 rounded-2xl border border-primary/20 bg-card space-y-4">
                      <Input value={annForm.title} onChange={(e) => setAnnForm((p) => ({ ...p, title: e.target.value }))} placeholder="公告标题" className="rounded-xl" />
                      <MarkdownEditor value={annForm.content} onChange={(v) => setAnnForm((p) => ({ ...p, content: v }))} placeholder="公告内容（支持Markdown格式）..." rows={6} />
                      <Input value={annForm.tags} onChange={(e) => setAnnForm((p) => ({ ...p, tags: e.target.value }))} placeholder="标签（用逗号分隔，如：安全,教程）" className="rounded-xl" />
                      <div className="flex items-center gap-3 flex-wrap">
                        <Select value={annForm.category} onValueChange={(v) => setAnnForm((p) => ({ ...p, category: v as "notice" | "knowledge" }))}>
                          <SelectTrigger className="w-32 rounded-xl"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="notice">通知公告</SelectItem>
                            <SelectItem value="knowledge">知识分享</SelectItem>
                          </SelectContent>
                        </Select>
                        <Select value={annForm.priority} onValueChange={(v) => setAnnForm((p) => ({ ...p, priority: v as "normal" | "important" | "urgent" }))}>
                          <SelectTrigger className="w-32 rounded-xl"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="normal">普通</SelectItem>
                            <SelectItem value="important">重要</SelectItem>
                            <SelectItem value="urgent">紧急</SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="flex-1" />
                        <Button variant="outline" onClick={() => setShowAnnForm(false)} className="rounded-xl">取消</Button>
                        <Button onClick={async () => {
                          if (!annForm.title.trim() || !annForm.content.trim()) return;
                          const tagsList = annForm.tags.split(/[,，]/).map((t) => t.trim()).filter(Boolean);
                          try {
                            await announcementApi.create({
                              title: annForm.title,
                              content: annForm.content,
                              category: annForm.category,
                              priority: annForm.priority,
                              tags: tagsList.length > 0 ? tagsList : undefined,
                            });
                            refreshAnnouncements();
                            setAnnForm({ title: "", content: "", priority: "normal", category: "notice", tags: "" });
                            setShowAnnForm(false);
                          } catch (err) {
                            console.error("发布失败", err);
                          }
                        }} className="rounded-xl">发布</Button>
                      </div>
                    </motion.div>
                  )}

                  <div className="space-y-3">
                    {annList.map((ann, i) => (
                      <motion.div key={ann.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.03 }}
                        className={`p-5 rounded-2xl border bg-card relative overflow-hidden ${ann.priority === "urgent" ? "border-destructive/30" : ann.priority === "important" ? "border-primary/30" : "border-border/60"}`}>
                        {ann.priority === "urgent" && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-destructive to-destructive/50" />}
                        {ann.priority === "important" && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary/50" />}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              {ann.pinned && <Pin className="w-3.5 h-3.5 text-primary shrink-0" />}
                              <h4 className="font-semibold text-foreground text-sm">{ann.title}</h4>
                              <Badge variant="outline" className={`rounded-lg text-xs ${ann.priority === "urgent" ? "bg-destructive/10 text-destructive" : ann.priority === "important" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                                {ann.priority === "urgent" ? "紧急" : ann.priority === "important" ? "重要" : "通知"}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{ann.content}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <span>{ann.publishedBy}</span>
                              <span>{new Date(ann.createdAt).toLocaleDateString("zh-CN")}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={async () => {
                              try { await announcementApi.togglePin(ann.id); refreshAnnouncements(); } catch {}
                            }}>
                              {ann.pinned ? <PinOff className="w-4 h-4 text-muted-foreground" /> : <Pin className="w-4 h-4 text-muted-foreground" />}
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-destructive hover:text-destructive" onClick={async () => {
                              try { await announcementApi.delete(ann.id); refreshAnnouncements(); } catch {}
                            }}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminDashboard;
