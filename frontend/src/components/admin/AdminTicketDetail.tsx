import { useState, useEffect } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ticketApi, adminApi } from "@/api";
import type { Ticket, TicketStatus, AdminUser } from "@/api";
import { useToast } from "@/hooks/use-toast";

const canEditTicket = (admin: AdminUser, ticket: Ticket) => {
  if (admin.role === "super_admin") return true;
  return ticket.assignee === admin.name || !ticket.assignee;
};

const statusMap = {
  pending: { label: "待处理", className: "bg-warning/10 text-warning border-warning/20" },
  in_progress: { label: "处理中", className: "bg-primary/10 text-primary border-primary/20" },
  completed: { label: "已完成", className: "bg-success/10 text-success border-success/20" },
};
const resolutionMap = { online: "线上远程", offline: "线下上门", flexible: "都可以" };

interface Props { ticket: Ticket; onBack: () => void; onUpdate: () => void; }

const AdminTicketDetail = ({ ticket, onBack, onUpdate }: Props) => {
  const [newMessage, setNewMessage] = useState("");
  const [technicians, setTechnicians] = useState<AdminUser[]>([]);
  const { toast } = useToast();
  const adminStr = localStorage.getItem("admin");
  const admin: AdminUser = adminStr ? JSON.parse(adminStr) : { id: 0, username: "", name: "管理员", role: "technician" };
  const editable = canEditTicket(admin, ticket);
  const isSuperAdmin = admin.role === "super_admin";

  useEffect(() => {
    adminApi.getTechnicians().then((res) => setTechnicians(res.data)).catch(() => {});
  }, []);

  const handleStatusChange = async (status: TicketStatus) => {
    try {
      await ticketApi.update(ticket.id, { status });
      onUpdate();
      toast({ title: "状态已更新", description: `工单状态已更改为「${statusMap[status].label}」` });
    } catch (err: any) {
      toast({ variant: "destructive", title: "更新失败", description: err.message });
    }
  };

  const handleAssign = async (name: string) => {
    try {
      await ticketApi.update(ticket.id, { assignee: name });
      onUpdate();
      toast({ title: "已指派", description: `工单已指派给 ${name}` });
    } catch (err: any) {
      toast({ variant: "destructive", title: "指派失败", description: err.message });
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      await ticketApi.addMessage(ticket.id, { content: newMessage.trim() });
      setNewMessage("");
      onUpdate();
    } catch (err: any) {
      toast({ variant: "destructive", title: "发送失败", description: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
        <Button variant="ghost" onClick={onBack} className="mb-2 group rounded-xl">
          <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" /> 返回列表
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 }} className="relative overflow-hidden rounded-2xl border border-border/60 bg-card">
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/[0.03] rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="p-6 relative">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold text-foreground font-display">工单信息</h3>
                <Badge variant="outline" className={`${statusMap[ticket.status].className} rounded-lg px-3 py-1`}>{statusMap[ticket.status].label}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["姓名", ticket.name], ["联系方式", ticket.contact],
                  ["宿舍", ticket.dormitory], ["期望方式", resolutionMap[ticket.resolutionMethod]],
                  ["电脑", `${ticket.brand} ${ticket.model}`], ["系统", ticket.os],
                  ["提交时间", new Date(ticket.createdAt).toLocaleString("zh-CN")], ["更新时间", new Date(ticket.updatedAt).toLocaleString("zh-CN")],
                ].map(([label, value]) => (
                  <div key={label} className="p-3 rounded-xl bg-muted/50">
                    <span className="text-muted-foreground text-xs block mb-0.5">{label}</span>
                    <span className="font-medium text-foreground">{value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-border/50">
                <p className="text-xs text-muted-foreground mb-1.5">问题描述</p>
                <p className="text-sm whitespace-pre-wrap text-foreground leading-relaxed">{ticket.description}</p>
              </div>
              {ticket.images.length > 0 && (
                <div className="mt-4 pt-4 border-t border-border/50">
                  <p className="text-xs text-muted-foreground mb-2">附件图片</p>
                  <div className="flex flex-wrap gap-2">
                    {ticket.images.map((img, i) => <img key={i} src={img} alt="" className="w-24 h-24 rounded-xl object-cover border border-border" />)}
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-border/60 bg-card overflow-hidden">
            <div className="p-6 pb-0"><h3 className="text-lg font-semibold text-foreground mb-4">沟通记录</h3></div>
            <div className="px-6 pb-6">
              {ticket.messages.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">暂无沟通记录</p>
              ) : (
                <div className="space-y-3 mb-4">
                  {ticket.messages.map((msg, i) => (
                    <motion.div key={msg.id} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} className={`flex ${msg.sender === "admin" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.sender === "admin" ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
                        <p className="text-xs opacity-70 mb-1">{msg.senderName}</p>
                        <p className="text-sm">{msg.content}</p>
                        <p className="text-xs opacity-50 mt-1">{new Date(msg.createdAt).toLocaleString("zh-CN")}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
              <div className="flex gap-2 pt-4 border-t border-border/50">
                <Textarea value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="回复用户..." rows={2} className="min-h-0 rounded-xl" />
                <Button onClick={handleSendMessage} size="icon" className="shrink-0 self-end rounded-xl shadow-md shadow-primary/20"><Send className="w-4 h-4" /></Button>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }} className="space-y-6">
          <div className="rounded-2xl border border-border/60 bg-card p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">操作</h3>
            {!editable && (
              <p className="text-sm text-muted-foreground mb-4 p-3 rounded-xl bg-muted/50 border border-border/50">
                此工单已指派给 <span className="text-primary font-medium">{ticket.assignee}</span>，你只能查看和留言
              </p>
            )}
            <div className="space-y-4">
              <div>
                <Label className="text-xs">修改状态</Label>
                <Select value={ticket.status} onValueChange={(v) => handleStatusChange(v as TicketStatus)} disabled={!editable}>
                  <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">待处理</SelectItem>
                    <SelectItem value="in_progress">处理中</SelectItem>
                    <SelectItem value="completed">已完成</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {isSuperAdmin ? (
                <div>
                  <Label className="text-xs">指派给</Label>
                  <Select value={ticket.assignee || ""} onValueChange={handleAssign}>
                    <SelectTrigger className="mt-1 rounded-xl"><SelectValue placeholder="选择处理人" /></SelectTrigger>
                    <SelectContent>
                      {technicians.map((a) => <SelectItem key={a.id} value={a.name}>{a.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              ) : !ticket.assignee ? (
                <Button onClick={() => handleAssign(admin.name)} className="w-full rounded-xl" variant="outline">
                  认领此工单
                </Button>
              ) : null}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminTicketDetail;
