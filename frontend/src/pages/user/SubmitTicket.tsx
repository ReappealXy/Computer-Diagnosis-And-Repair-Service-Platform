import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Upload, X, CheckCircle2, Monitor, Cpu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ticketApi } from "@/api";
import type { ResolutionMethod } from "@/api";

const osList = ["Windows 11", "Windows 10", "macOS", "Linux", "其他"];
const brandList = ["联想", "戴尔", "惠普", "华硕", "苹果", "华为", "小米", "其他"];

const SectionCard = ({ children, title, icon: Icon, delay = 0 }: { children: React.ReactNode; title: string; icon: React.ElementType; delay?: number }) => (
  <motion.div
    initial={{ y: 30, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.5, delay }}
    className="relative overflow-hidden rounded-2xl border border-border/60 bg-card p-6 hover:border-primary/20 transition-colors"
  >
    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/[0.03] rounded-full -translate-y-1/2 translate-x-1/2" />
    <div className="relative">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      </div>
      {children}
    </div>
  </motion.div>
);

const SubmitTicket = () => {
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", studentId: "", contactType: "phone" as "phone" | "wechat", contact: "", dormitory: "", brand: "", model: "", os: "", description: "", resolutionMethod: "flexible" as ResolutionMethod,
  });

  const updateField = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => { if (ev.target?.result) setImages((prev) => [...prev, ev.target!.result as string]); };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await ticketApi.create({ ...form, images });
      setTicketId(res.data.id);
      setSubmitted(true);
    } catch (err: any) {
      console.error("提交失败", err);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, type: "spring" }} className="relative w-full max-w-md">
          <div className="overflow-hidden rounded-2xl border border-border/60 bg-card text-center p-8">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }} className="mx-auto w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10 text-success" />
            </motion.div>
            <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="text-2xl font-bold text-foreground mb-2 font-display">提交成功！</motion.h2>
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="space-y-4">
              <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
                <p className="text-sm text-muted-foreground mb-1">您的工单号为</p>
                <p className="text-3xl font-mono font-bold text-flow-gradient select-all">{ticketId}</p>
              </div>
              <p className="text-sm text-muted-foreground">请保存此工单号，用于后续查询维修进度</p>
              <div className="flex flex-col gap-2 pt-2">
                <Link to="/user/query"><Button className="w-full rounded-xl h-11">查询工单进度</Button></Link>
                <Link to="/user"><Button variant="outline" className="w-full rounded-xl h-11">返回</Button></Link>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
          <Link to="/user" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group">
            <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" /> 返回
          </Link>
        </motion.div>

        <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="text-2xl font-bold text-foreground mb-6 font-display">提交维修工单</motion.h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <SectionCard title="个人信息" icon={Monitor} delay={0.15}>
            <div className="space-y-4">
              <div><Label htmlFor="name">姓名 *</Label><Input id="name" required value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="请输入姓名" className="mt-1 rounded-xl" /></div>
              <div><Label htmlFor="studentId">学号 *</Label><Input id="studentId" required value={form.studentId} onChange={(e) => updateField("studentId", e.target.value)} placeholder="如：20220114087" className="mt-1 rounded-xl" /></div>
              <div>
                <Label>联系方式 *</Label>
                <div className="mt-1 flex gap-2">
                  <Select value={form.contactType} onValueChange={(v) => updateField("contactType", v)}>
                    <SelectTrigger className="w-28 rounded-xl shrink-0"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="phone">手机</SelectItem>
                      <SelectItem value="wechat">微信</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input id="contact" required value={form.contact} onChange={(e) => updateField("contact", e.target.value)} placeholder={form.contactType === "phone" ? "请输入手机号" : "请输入微信号"} className="rounded-xl" />
                </div>
              </div>
              <div><Label htmlFor="dormitory">宿舍地址 *</Label><Input id="dormitory" required value={form.dormitory} onChange={(e) => updateField("dormitory", e.target.value)} placeholder="如：慧园二舍124" className="mt-1 rounded-xl" /></div>
            </div>
          </SectionCard>

          <SectionCard title="电脑信息" icon={Cpu} delay={0.25}>
            <div className="space-y-4">
              <div><Label>品牌 *</Label><Select required value={form.brand} onValueChange={(v) => updateField("brand", v)}><SelectTrigger className="mt-1 rounded-xl"><SelectValue placeholder="选择品牌" /></SelectTrigger><SelectContent>{brandList.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select></div>
              <div><Label htmlFor="model">型号</Label><Input id="model" value={form.model} onChange={(e) => updateField("model", e.target.value)} placeholder="如：小新Pro 16" className="mt-1 rounded-xl" /></div>
              <div><Label>操作系统 *</Label><Select required value={form.os} onValueChange={(v) => updateField("os", v)}><SelectTrigger className="mt-1 rounded-xl"><SelectValue placeholder="选择操作系统" /></SelectTrigger><SelectContent>{osList.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select></div>
            </div>
          </SectionCard>

          <SectionCard title="问题描述" icon={Monitor} delay={0.35}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="description">详细描述 *</Label>
                <Textarea id="description" required rows={5} value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="请详细描述遇到的问题，包括出现时间、频率等信息..." className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>上传截图（可选）</Label>
                <div className="mt-2 flex flex-wrap gap-3">
                  <AnimatePresence>
                    {images.map((img, i) => (
                      <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="relative w-20 h-20 rounded-xl overflow-hidden border border-border group">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))} className="absolute inset-0 bg-destructive/80 text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-5 h-5" /></button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  <label className="w-20 h-20 rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center cursor-pointer transition-colors hover:bg-primary/5">
                    <Upload className="w-5 h-5 text-muted-foreground" /><span className="text-xs text-muted-foreground mt-1">上传</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>
              <div>
                <Label>期望解决方式 *</Label>
                <RadioGroup value={form.resolutionMethod} onValueChange={(v) => updateField("resolutionMethod", v)} className="mt-3 grid grid-cols-3 gap-3">
                  {[
                    { value: "online", label: "线上远程", emoji: "🖥️" },
                    { value: "offline", label: "线下上门", emoji: "🏠" },
                    { value: "flexible", label: "都可以", emoji: "✅" },
                  ].map((opt) => (
                    <label key={opt.value} className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 cursor-pointer transition-all ${form.resolutionMethod === opt.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}>
                      <RadioGroupItem value={opt.value} id={opt.value} className="sr-only" />
                      <span className="text-xl">{opt.emoji}</span>
                      <span className="text-xs font-medium text-foreground">{opt.label}</span>
                    </label>
                  ))}
                </RadioGroup>
              </div>
            </div>
          </SectionCard>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}>
            <Button type="submit" size="lg" className="w-full rounded-xl h-12 text-base font-semibold shadow-lg shadow-primary/20" disabled={loading}>
              {loading ? "提交中..." : "提交工单"}
            </Button>
          </motion.div>
        </form>
      </div>
    </div>
  );
};

export default SubmitTicket;
