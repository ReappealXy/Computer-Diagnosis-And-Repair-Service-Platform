import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, Clock, Loader2, CheckCircle2, Plus, LogOut, Send, Megaphone, Pin, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ticketApi, announcementApi } from "@/api";
import type { Ticket, User, Announcement } from "@/api";

const statusMap = {
  pending: { label: "待处理", icon: Clock, className: "bg-warning/10 text-warning border-warning/20" },
  in_progress: { label: "处理中", icon: Loader2, className: "bg-primary/10 text-primary border-primary/20" },
  completed: { label: "已完成", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
};
const resolutionMap = { online: "线上远程", offline: "线下上门", flexible: "都可以" };
const priorityMap = {
  normal: { label: "通知", className: "bg-muted text-muted-foreground" },
  important: { label: "重要", className: "bg-primary/10 text-primary" },
  urgent: { label: "紧急", className: "bg-destructive/10 text-destructive" },
};

const UserDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"tickets" | "announcements">("tickets");
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) { navigate("/user/login"); return; }
    const u = JSON.parse(stored) as User;
    setUser(u);
    ticketApi.getUserTickets().then((res) => setTickets(res.data)).catch(() => {});
    announcementApi.getAll().then((res) => setAnnouncements(res.data)).catch(() => {});
  }, [navigate]);

  const refreshTickets = () => {
    ticketApi.getUserTickets().then((res) => setTickets(res.data)).catch(() => {});
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedTicket) return;
    try {
      await ticketApi.addMessage(selectedTicket.id, { content: newMessage.trim() });
      setNewMessage("");
      const res = await ticketApi.getById(selectedTicket.id);
      setSelectedTicket(res.data);
      refreshTickets();
    } catch (err) {
      console.error("发送失败", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />

      <div className="relative z-10 max-w-3xl mx-auto px-4 py-8">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center justify-between mb-6">
          <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors group">
            <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" /> 首页
          </Link>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.studentId}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-xl text-muted-foreground hover:text-destructive">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {selectedTicket ? (
            <motion.div key="detail" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-5">
              <button onClick={() => setSelectedTicket(null)} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors group">
                <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" /> 返回列表
              </button>

              <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card">
                <div className="absolute top-0 right-0 w-40 h-40 bg-primary/[0.03] rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-mono text-lg font-bold text-foreground">{selectedTicket.id}</h3>
                    <Badge variant="outline" className={`${statusMap[selectedTicket.status].className} rounded-lg px-3 py-1`}>{statusMap[selectedTicket.status].label}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="p-3 rounded-xl bg-muted/50"><span className="text-muted-foreground text-xs block mb-0.5">电脑</span><span className="font-medium text-foreground">{selectedTicket.brand} {selectedTicket.model}</span></div>
                    <div className="p-3 rounded-xl bg-muted/50"><span className="text-muted-foreground text-xs block mb-0.5">系统</span><span className="font-medium text-foreground">{selectedTicket.os}</span></div>
                    <div className="p-3 rounded-xl bg-muted/50"><span className="text-muted-foreground text-xs block mb-0.5">解决方式</span><span className="font-medium text-foreground">{resolutionMap[selectedTicket.resolutionMethod]}</span></div>
                    <div className="p-3 rounded-xl bg-muted/50"><span className="text-muted-foreground text-xs block mb-0.5">提交时间</span><span className="font-medium text-foreground">{new Date(selectedTicket.createdAt).toLocaleDateString("zh-CN")}</span></div>
                    {selectedTicket.assignee && <div className="col-span-2 p-3 rounded-xl bg-primary/5 border border-primary/10"><span className="text-muted-foreground text-xs block mb-0.5">处理人</span><span className="font-medium text-primary">{selectedTicket.assignee}</span></div>}
                  </div>
                  <div className="mt-4 pt-4 border-t border-border/50">
                    <p className="text-xs text-muted-foreground mb-1.5">问题描述</p>
                    <p className="text-sm text-foreground leading-relaxed">{selectedTicket.description}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
                <div className="p-6 pb-0"><h3 className="text-lg font-semibold text-foreground mb-4">沟通记录</h3></div>
                <div className="px-6 pb-6">
                  {selectedTicket.messages.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground text-sm">暂无沟通记录</div>
                  ) : (
                    <div className="space-y-3 mb-4">
                      {selectedTicket.messages.map((msg, i) => (
                        <motion.div key={msg.id} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }}
                          className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.sender === "user" ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
                            <p className="text-xs opacity-70 mb-1">{msg.senderName}</p>
                            <p className="text-sm">{msg.content}</p>
                            <p className="text-xs opacity-50 mt-1">{new Date(msg.createdAt).toLocaleString("zh-CN")}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                  {selectedTicket.status !== "completed" && (
                    <div className="flex gap-2 pt-4 border-t border-border/50">
                      <Textarea value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="输入留言..." rows={2} className="min-h-0 rounded-xl" />
                      <Button onClick={handleSendMessage} size="icon" className="shrink-0 self-end rounded-xl shadow-md shadow-primary/20"><Send className="w-4 h-4" /></Button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-2xl font-bold text-foreground font-display">我的工单</motion.h1>

              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 }} className="flex rounded-xl bg-muted/50 p-1">
                <button onClick={() => setActiveTab("tickets")} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${activeTab === "tickets" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
                  <FileText className="w-4 h-4" /> 我的工单
                  {tickets.length > 0 && <span className="text-xs bg-primary/10 text-primary px-1.5 rounded-full">{tickets.length}</span>}
                </button>
                <button onClick={() => setActiveTab("announcements")} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${activeTab === "announcements" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
                  <Megaphone className="w-4 h-4" /> 公告通知
                  {announcements.length > 0 && <span className="text-xs bg-accent/10 text-accent px-1.5 rounded-full">{announcements.length}</span>}
                </button>
              </motion.div>

              {activeTab === "tickets" && (
                <>
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
                    <Link to="/user/submit">
                      <Button className="w-full rounded-xl h-12 text-base font-semibold shadow-lg shadow-primary/20">
                        <Plus className="w-5 h-5 mr-2" /> 提交新工单
                      </Button>
                    </Link>
                  </motion.div>

                  {tickets.length === 0 ? (
                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}
                      className="rounded-2xl border border-border/60 bg-card p-12 text-center">
                      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                        <FileText className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <p className="text-muted-foreground mb-2">暂无工单</p>
                      <p className="text-sm text-muted-foreground">提交一个维修工单，开始使用义诊服务</p>
                    </motion.div>
                  ) : (
                    <div className="space-y-3">
                      {tickets.map((ticket, i) => {
                        const StatusIcon = statusMap[ticket.status].icon;
                        return (
                          <motion.div key={ticket.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.05 }}
                            onClick={() => setSelectedTicket(ticket)}
                            className="group p-5 rounded-2xl border border-border/60 bg-card hover:shadow-lg hover:shadow-primary/5 hover:border-primary/20 cursor-pointer transition-all duration-200 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/[0.02] rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
                            <div className="relative">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-sm font-medium text-foreground">{ticket.id}</span>
                                  <Badge variant="outline" className={`${statusMap[ticket.status].className} rounded-lg text-xs`}>
                                    <StatusIcon className={`w-3 h-3 mr-1 ${ticket.status === "in_progress" ? "animate-spin" : ""}`} />
                                    {statusMap[ticket.status].label}
                                  </Badge>
                                </div>
                                <span className="text-xs text-muted-foreground">{new Date(ticket.createdAt).toLocaleDateString("zh-CN")}</span>
                              </div>
                              <p className="text-sm text-foreground font-medium">{ticket.brand} {ticket.model} · {ticket.os}</p>
                              <p className="text-sm text-muted-foreground truncate mt-1">{ticket.description}</p>
                              {ticket.assignee && <p className="text-xs text-muted-foreground mt-2">处理人：<span className="text-primary">{ticket.assignee}</span></p>}
                              {ticket.messages.length > 0 && (
                                <div className="flex items-center gap-1 mt-2 text-xs text-primary">
                                  <Send className="w-3 h-3" /> {ticket.messages.length} 条沟通记录
                                </div>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {activeTab === "announcements" && (
                <div className="space-y-3">
                  {announcements.length === 0 ? (
                    <div className="rounded-2xl border border-border/60 bg-card p-12 text-center">
                      <Megaphone className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
                      <p className="text-muted-foreground">暂无公告</p>
                    </div>
                  ) : (
                    announcements.map((ann, i) => (
                      <motion.div key={ann.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.05 }}
                        className={`p-5 rounded-2xl border bg-card relative overflow-hidden ${ann.priority === "urgent" ? "border-destructive/30" : ann.priority === "important" ? "border-primary/30" : "border-border/60"}`}>
                        {ann.priority === "urgent" && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-destructive to-destructive/50" />}
                        {ann.priority === "important" && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary/50" />}
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${ann.priority === "urgent" ? "bg-destructive/10" : ann.priority === "important" ? "bg-primary/10" : "bg-muted"}`}>
                            {ann.priority === "urgent" ? <AlertTriangle className="w-5 h-5 text-destructive" /> : <Megaphone className={`w-5 h-5 ${ann.priority === "important" ? "text-primary" : "text-muted-foreground"}`} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              {ann.pinned && <Pin className="w-3.5 h-3.5 text-primary shrink-0" />}
                              <h3 className="font-semibold text-foreground text-sm">{ann.title}</h3>
                              <Badge variant="outline" className={`${priorityMap[ann.priority].className} rounded-lg text-xs`}>{priorityMap[ann.priority].label}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground leading-relaxed mt-2">{ann.summary || ann.content}</p>
                            <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                              <span>发布者：{ann.publishedBy}</span>
                              <span>{new Date(ann.createdAt).toLocaleDateString("zh-CN")}</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default UserDashboard;
