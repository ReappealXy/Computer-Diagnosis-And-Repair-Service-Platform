import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, Send, Clock, Loader2, CheckCircle2, Phone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ticketApi, adminApi } from "@/api";
import type { Ticket, AdminUser } from "@/api";

const statusMap = {
  pending: { label: "待处理", icon: Clock, className: "bg-warning/10 text-warning border-warning/20" },
  in_progress: { label: "处理中", icon: Loader2, className: "bg-primary/10 text-primary border-primary/20" },
  completed: { label: "已完成", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
};
const resolutionMap = { online: "线上远程", offline: "线下上门", flexible: "都可以" };

const QueryTicket = () => {
  const [ticketId, setTicketId] = useState("");
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [assigneeAdmin, setAssigneeAdmin] = useState<AdminUser | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res = await ticketApi.getById(ticketId.trim());
      setTicket(res.data);
      setNotFound(false);
      // 查找处理人联系方式
      if (res.data.assignee) {
        try {
          const adminRes = await adminApi.getByName(res.data.assignee);
          setAssigneeAdmin(adminRes.data);
        } catch { setAssigneeAdmin(null); }
      } else {
        setAssigneeAdmin(null);
      }
    } catch {
      setTicket(null);
      setNotFound(true);
      setAssigneeAdmin(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !ticket) return;
    try {
      await ticketApi.addMessage(ticket.id, { content: newMessage.trim() });
      setNewMessage("");
      // 刷新工单
      const res = await ticketApi.getById(ticket.id);
      setTicket(res.data);
    } catch (err) {
      console.error("发送失败", err);
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full bg-accent/5 blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
          <Link to="/user" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group">
            <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" /> 返回
          </Link>
        </motion.div>

        <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="text-2xl font-bold text-foreground mb-6 font-display">查询工单</motion.h1>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }} className="flex gap-2 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={ticketId} onChange={(e) => setTicketId(e.target.value)} placeholder="输入工单号，如 WD20260315001" className="pl-9 rounded-xl" onKeyDown={(e) => e.key === "Enter" && handleSearch()} />
          </div>
          <Button onClick={handleSearch} className="rounded-xl px-6 shadow-md shadow-primary/20" disabled={loading}>
            {loading ? "查询中..." : "查询"}
          </Button>
        </motion.div>

        <AnimatePresence mode="wait">
          {notFound && (
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="rounded-2xl border border-border/60 bg-card p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">未找到该工单，请检查工单号是否正确</p>
            </motion.div>
          )}

          {ticket && (
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card">
                <div className="absolute top-0 right-0 w-40 h-40 bg-primary/[0.03] rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-mono text-lg font-bold text-foreground">{ticket.id}</h3>
                    <Badge variant="outline" className={`${statusMap[ticket.status].className} rounded-lg px-3 py-1`}>{statusMap[ticket.status].label}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="p-3 rounded-xl bg-muted/50"><span className="text-muted-foreground text-xs block mb-0.5">提交人</span><span className="font-medium text-foreground">{ticket.name}</span></div>
                    <div className="p-3 rounded-xl bg-muted/50"><span className="text-muted-foreground text-xs block mb-0.5">联系方式</span><span className="font-medium text-foreground">{ticket.contact}</span></div>
                    <div className="p-3 rounded-xl bg-muted/50"><span className="text-muted-foreground text-xs block mb-0.5">宿舍</span><span className="font-medium text-foreground">{ticket.dormitory}</span></div>
                    <div className="p-3 rounded-xl bg-muted/50"><span className="text-muted-foreground text-xs block mb-0.5">解决方式</span><span className="font-medium text-foreground">{resolutionMap[ticket.resolutionMethod]}</span></div>
                    <div className="p-3 rounded-xl bg-muted/50"><span className="text-muted-foreground text-xs block mb-0.5">电脑</span><span className="font-medium text-foreground">{ticket.brand} {ticket.model}</span></div>
                    <div className="p-3 rounded-xl bg-muted/50"><span className="text-muted-foreground text-xs block mb-0.5">系统</span><span className="font-medium text-foreground">{ticket.os}</span></div>
                    {ticket.assignee && (
                      <div className="col-span-2 p-3 rounded-xl bg-primary/5 border border-primary/10">
                        <span className="text-muted-foreground text-xs block mb-0.5">处理人</span>
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-primary">{ticket.assignee}</span>
                          {assigneeAdmin?.phone && (
                            <a href={`tel:${assigneeAdmin.phone}`} className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors bg-primary/10 rounded-lg px-2.5 py-1">
                              <Phone className="w-3 h-3" />{assigneeAdmin.phone}
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 pt-4 border-t border-border/50">
                    <p className="text-xs text-muted-foreground mb-1.5">问题描述</p>
                    <p className="text-sm text-foreground leading-relaxed">{ticket.description}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
                <div className="p-6 pb-0">
                  <h3 className="text-lg font-semibold text-foreground mb-4">沟通记录</h3>
                </div>
                <div className="px-6 pb-6">
                  {ticket.messages.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground text-sm">暂无沟通记录</div>
                  ) : (
                    <div className="space-y-3 mb-4">
                      {ticket.messages.map((msg, i) => (
                        <motion.div key={msg.id} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.sender === "user" ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
                            <p className="text-xs opacity-70 mb-1">{msg.senderName}</p>
                            <p className="text-sm">{msg.content}</p>
                            <p className="text-xs opacity-50 mt-1">{new Date(msg.createdAt).toLocaleString("zh-CN")}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                  {ticket.status !== "completed" && (
                    <div className="flex gap-2 pt-4 border-t border-border/50">
                      <Textarea value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="输入留言..." rows={2} className="min-h-0 rounded-xl" />
                      <Button onClick={handleSendMessage} size="icon" className="shrink-0 self-end rounded-xl shadow-md shadow-primary/20"><Send className="w-4 h-4" /></Button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default QueryTicket;
