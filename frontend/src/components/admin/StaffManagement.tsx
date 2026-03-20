import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, UserCog, Search, Users, ShieldCheck, ArrowUpRight, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi, userApi, ticketApi } from "@/api";
import type { AdminUser, User, Ticket } from "@/api";
import { useToast } from "@/hooks/use-toast";

const emptyTechForm = { username: "", name: "", phone: "", specialties: "", password: "" };
const emptyUserForm = { username: "", name: "", studentId: "", phone: "", wechat: "", password: "" };

const StaffManagement = () => {
  const { toast } = useToast();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [userList, setUserList] = useState<User[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [techForm, setTechForm] = useState(emptyTechForm);
  const [userForm, setUserForm] = useState(emptyUserForm);
  const [searchQuery, setSearchQuery] = useState("");
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [resetPasswordDialog, setResetPasswordDialog] = useState<{ id: number; name: string; type: "admin" | "user" } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ title: string; description: string; onConfirm: () => void } | null>(null);

  const refreshData = () => {
    adminApi.getAll().then((res) => setAdmins(res.data)).catch(() => {});
    userApi.getAll().then((res) => setUserList(res.data)).catch(() => {});
    ticketApi.getAll({ pageSize: 1000 }).then((res) => setTickets(res.data.list)).catch(() => {});
  };

  useEffect(() => { refreshData(); }, []);

  const technicians = useMemo(() => {
    const techs = admins.filter((a) => a.role === "technician");
    return techs
      .filter((t) => !searchQuery || t.name.includes(searchQuery) || t.username.includes(searchQuery))
      .map((t) => {
        const myTickets = tickets.filter((tk) => tk.assignee === t.name);
        return {
          ...t,
          total: myTickets.length,
          pending: myTickets.filter((tk) => tk.status === "pending").length,
          inProgress: myTickets.filter((tk) => tk.status === "in_progress").length,
          completed: myTickets.filter((tk) => tk.status === "completed").length,
        };
      });
  }, [admins, tickets, searchQuery]);

  const filteredUsers = useMemo(() => {
    return userList.filter((u) =>
      !userSearchQuery || u.name.includes(userSearchQuery) || u.studentId.includes(userSearchQuery) || u.username.includes(userSearchQuery)
    );
  }, [userList, userSearchQuery]);

  // Technician CRUD
  const openAddTech = () => { setEditingId(null); setTechForm(emptyTechForm); setDialogOpen(true); };
  const openEditTech = (a: AdminUser) => {
    setEditingId(a.id);
    setTechForm({ username: a.username, name: a.name, phone: a.phone || "", specialties: (a.specialties || []).join("、"), password: "" });
    setDialogOpen(true);
  };
  const handleSaveTech = async () => {
    if (!techForm.username.trim() || !techForm.name.trim()) {
      toast({ variant: "destructive", title: "请填写必填项" }); return;
    }
    const specialties = techForm.specialties.split(/[,，、]/).map((s) => s.trim()).filter(Boolean);
    try {
      if (editingId) {
        await adminApi.update(editingId, { name: techForm.name, phone: techForm.phone || undefined, specialties });
        toast({ title: "已更新", description: `${techForm.name} 信息已更新` });
      } else {
        await adminApi.create({ username: techForm.username, name: techForm.name, password: techForm.password || techForm.username, phone: techForm.phone || undefined, specialties });
        toast({ title: "已添加", description: `技术人员 ${techForm.name} 已添加` });
      }
      refreshData();
      setDialogOpen(false);
    } catch (err: any) {
      toast({ variant: "destructive", title: "操作失败", description: err.message });
    }
  };
  const handleDeleteTech = (a: AdminUser) => {
    setConfirmAction({
      title: "删除技术人员",
      description: `确定删除技术人员「${a.name}」？此操作不可撤销。`,
      onConfirm: async () => {
        try {
          await adminApi.delete(a.id);
          refreshData();
          toast({ title: "已删除", description: `${a.name} 已移除` });
        } catch (err: any) {
          toast({ variant: "destructive", title: "删除失败", description: err.message });
        }
        setConfirmAction(null);
      },
    });
  };

  // User CRUD
  const openAddUser = () => { setEditingUserId(null); setUserForm(emptyUserForm); setUserDialogOpen(true); };
  const openEditUser = (u: User) => {
    setEditingUserId(u.id);
    setUserForm({ username: u.username, name: u.name, studentId: u.studentId, phone: u.phone || "", wechat: u.wechat || "", password: "" });
    setUserDialogOpen(true);
  };
  const handleSaveUser = async () => {
    if (!userForm.username.trim() || !userForm.name.trim() || !userForm.studentId.trim()) {
      toast({ variant: "destructive", title: "请填写必填项（姓名、用户名、学号）" }); return;
    }
    try {
      if (editingUserId) {
        await userApi.update(editingUserId, { username: userForm.username, name: userForm.name, studentId: userForm.studentId, phone: userForm.phone || undefined, wechat: userForm.wechat || undefined });
        toast({ title: "已更新", description: `${userForm.name} 信息已更新` });
      } else {
        await userApi.create({ username: userForm.username, name: userForm.name, studentId: userForm.studentId, password: userForm.password || userForm.username, phone: userForm.phone || undefined, wechat: userForm.wechat || undefined });
        toast({ title: "已添加", description: `用户 ${userForm.name} 已添加` });
      }
      refreshData();
      setUserDialogOpen(false);
    } catch (err: any) {
      toast({ variant: "destructive", title: "操作失败", description: err.message });
    }
  };
  const handleDeleteUser = (u: User) => {
    setConfirmAction({
      title: "删除用户",
      description: `确定删除用户「${u.name}」？此操作不可撤销。`,
      onConfirm: async () => {
        try {
          await userApi.delete(u.id);
          refreshData();
          toast({ title: "已删除", description: `${u.name} 已移除` });
        } catch (err: any) {
          toast({ variant: "destructive", title: "删除失败", description: err.message });
        }
        setConfirmAction(null);
      },
    });
  };
  const handlePromote = (u: User) => {
    setConfirmAction({
      title: "提升为技术人员",
      description: `确定将「${u.name}」设置为技术人员？提升后该用户将从普通用户列表移至技术人员列表。`,
      onConfirm: async () => {
        try {
          await userApi.promote(u.id);
          refreshData();
          toast({ title: "已提升", description: `${u.name} 已成为技术人员` });
        } catch (err: any) {
          toast({ variant: "destructive", title: "提升失败", description: err.message });
        }
        setConfirmAction(null);
      },
    });
  };
  const handleResetPassword = async () => {
    if (!resetPasswordDialog) return;
    try {
      if (resetPasswordDialog.type === "admin") {
        await adminApi.resetPassword(resetPasswordDialog.id, "123456");
      } else {
        await userApi.resetPassword(resetPasswordDialog.id, "123456");
      }
      toast({ title: "密码已重置", description: `${resetPasswordDialog.name} 的密码已重置为 123456` });
    } catch (err: any) {
      toast({ variant: "destructive", title: "重置失败", description: err.message });
    }
    setResetPasswordDialog(null);
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="technicians" className="w-full">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center justify-between gap-3 mb-4">
          <TabsList className="rounded-xl">
            <TabsTrigger value="technicians" className="rounded-lg gap-1.5">
              <ShieldCheck className="w-4 h-4" /> 技术人员
            </TabsTrigger>
            <TabsTrigger value="users" className="rounded-lg gap-1.5">
              <Users className="w-4 h-4" /> 普通用户
            </TabsTrigger>
          </TabsList>
        </motion.div>

        <TabsContent value="technicians" className="space-y-4">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="搜索技术人员..." className="pl-9 rounded-xl" />
            </div>
            <Button onClick={openAddTech} className="rounded-xl" size="sm">
              <Plus className="w-4 h-4 mr-1" /> 添加技术人员
            </Button>
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 }}
            className="rounded-2xl border border-border/60 bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>姓名</TableHead>
                  <TableHead>账号</TableHead>
                  <TableHead>电话</TableHead>
                  <TableHead>擅长领域</TableHead>
                  <TableHead className="text-center">总工单</TableHead>
                  <TableHead className="text-center">待处理</TableHead>
                  <TableHead className="text-center">处理中</TableHead>
                  <TableHead className="text-center">已完成</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {technicians.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                      <UserCog className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      <p>暂无技术人员</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  technicians.map((t, i) => (
                    <motion.tr key={t.id} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.03 }}
                      className="border-b transition-colors hover:bg-muted/50">
                      <TableCell className="font-medium">{t.name}</TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">{t.username}</TableCell>
                      <TableCell className="text-sm">{t.phone || "-"}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {(t.specialties || []).map((s) => (
                            <Badge key={s} variant="outline" className="rounded-lg text-xs bg-primary/5 text-primary border-primary/20">{s}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-semibold">{t.total}</TableCell>
                      <TableCell className="text-center text-warning font-semibold">{t.pending}</TableCell>
                      <TableCell className="text-center text-primary font-semibold">{t.inProgress}</TableCell>
                      <TableCell className="text-center text-success font-semibold">{t.completed}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => openEditTech(t)} title="编辑">
                            <Pencil className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => setResetPasswordDialog({ id: t.id, name: t.name, type: "admin" })} title="重置密码">
                            <KeyRound className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-destructive hover:text-destructive" onClick={() => handleDeleteTech(t)} title="删除">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))
                )}
              </TableBody>
            </Table>
          </motion.div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={userSearchQuery} onChange={(e) => setUserSearchQuery(e.target.value)} placeholder="搜索学号、姓名..." className="pl-9 rounded-xl" />
            </div>
            <Button onClick={openAddUser} className="rounded-xl" size="sm">
              <Plus className="w-4 h-4 mr-1" /> 添加用户
            </Button>
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 }}
            className="rounded-2xl border border-border/60 bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>姓名</TableHead>
                  <TableHead>用户名</TableHead>
                  <TableHead>学号</TableHead>
                  <TableHead>手机</TableHead>
                  <TableHead>微信</TableHead>
                  <TableHead className="text-center">工单数</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      <p>暂无用户</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((u, i) => {
                    const userTicketCount = tickets.filter((t) => t.userId === u.id).length;
                    return (
                      <motion.tr key={u.id} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.03 }}
                        className="border-b transition-colors hover:bg-muted/50">
                        <TableCell className="font-medium">{u.name}</TableCell>
                        <TableCell className="font-mono text-sm text-muted-foreground">{u.username}</TableCell>
                        <TableCell className="font-mono text-sm">{u.studentId}</TableCell>
                        <TableCell className="text-sm">{u.phone || "-"}</TableCell>
                        <TableCell className="text-sm">{u.wechat || "-"}</TableCell>
                        <TableCell className="text-center font-semibold">{userTicketCount}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => openEditUser(u)} title="编辑">
                              <Pencil className="w-4 h-4 text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => setResetPasswordDialog({ id: u.id, name: u.name, type: "user" })} title="重置密码">
                              <KeyRound className="w-4 h-4 text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-primary hover:text-primary" onClick={() => handlePromote(u)} title="设为技术人员">
                              <ArrowUpRight className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-destructive hover:text-destructive" onClick={() => handleDeleteUser(u)} title="删除">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </motion.div>
        </TabsContent>
      </Tabs>

      {/* Technician Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "编辑技术人员" : "添加技术人员"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs">姓名 *</Label>
              <Input value={techForm.name} onChange={(e) => setTechForm((p) => ({ ...p, name: e.target.value }))} placeholder="如：赵技术" className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs">登录账号 *</Label>
              <Input value={techForm.username} onChange={(e) => setTechForm((p) => ({ ...p, username: e.target.value }))} placeholder="如：20220114300" className="mt-1 rounded-xl" disabled={!!editingId} />
            </div>
            {!editingId && (
              <div>
                <Label className="text-xs">初始密码</Label>
                <Input value={techForm.password} onChange={(e) => setTechForm((p) => ({ ...p, password: e.target.value }))} placeholder="留空则默认与账号相同" className="mt-1 rounded-xl" />
              </div>
            )}
            <div>
              <Label className="text-xs">联系电话</Label>
              <Input value={techForm.phone} onChange={(e) => setTechForm((p) => ({ ...p, phone: e.target.value }))} placeholder="选填" className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs">擅长领域</Label>
              <Input value={techForm.specialties} onChange={(e) => setTechForm((p) => ({ ...p, specialties: e.target.value }))} placeholder="用顿号分隔，如：硬件维修、系统安装" className="mt-1 rounded-xl" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">取消</Button>
            <Button onClick={handleSaveTech} className="rounded-xl">{editingId ? "保存" : "添加"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Dialog */}
      <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editingUserId ? "编辑用户" : "添加用户"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs">姓名 *</Label>
              <Input value={userForm.name} onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))} placeholder="如：张同学" className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs">用户名 *</Label>
              <Input value={userForm.username} onChange={(e) => setUserForm((p) => ({ ...p, username: e.target.value }))} placeholder="如：20220114200" className="mt-1 rounded-xl" disabled={!!editingUserId} />
            </div>
            <div>
              <Label className="text-xs">学号 *</Label>
              <Input value={userForm.studentId} onChange={(e) => setUserForm((p) => ({ ...p, studentId: e.target.value }))} placeholder="如：20220114200" className="mt-1 rounded-xl" />
            </div>
            {!editingUserId && (
              <div>
                <Label className="text-xs">初始密码</Label>
                <Input value={userForm.password} onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))} placeholder="留空则默认与账号相同" className="mt-1 rounded-xl" />
              </div>
            )}
            <div>
              <Label className="text-xs">手机号</Label>
              <Input value={userForm.phone} onChange={(e) => setUserForm((p) => ({ ...p, phone: e.target.value }))} placeholder="选填" className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs">微信号</Label>
              <Input value={userForm.wechat} onChange={(e) => setUserForm((p) => ({ ...p, wechat: e.target.value }))} placeholder="选填" className="mt-1 rounded-xl" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUserDialogOpen(false)} className="rounded-xl">取消</Button>
            <Button onClick={handleSaveUser} className="rounded-xl">{editingUserId ? "保存" : "添加"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={!!resetPasswordDialog} onOpenChange={() => setResetPasswordDialog(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>重置密码</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-2">
            确定将 <span className="text-foreground font-medium">{resetPasswordDialog?.name}</span> 的密码重置为默认密码 <code className="bg-muted px-1.5 py-0.5 rounded text-xs">123456</code> ？
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetPasswordDialog(null)} className="rounded-xl">取消</Button>
            <Button onClick={handleResetPassword} className="rounded-xl">确认重置</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Action Dialog */}
      <Dialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>{confirmAction?.title}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-2">{confirmAction?.description}</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmAction(null)} className="rounded-xl">取消</Button>
            <Button variant="destructive" onClick={confirmAction?.onConfirm} className="rounded-xl">确认</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StaffManagement;
