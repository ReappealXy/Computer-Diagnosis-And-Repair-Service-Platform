import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Monitor, Cpu, Wifi, HardDrive, Terminal,
  ChevronRight, Wrench, Search,
  Zap, Clock, Users, Heart, ArrowRight,
  FileText, MessageSquare, CheckCircle2, ShieldCheck,
  Bell, X, Pin, AlertTriangle, Megaphone, User, BookOpen,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import collegeLogo from "@/assets/college-logo.jpg";
import { announcementApi } from "@/api";
import type { Announcement } from "@/api";

const floatingIcons = [
  { Icon: Cpu, x: "8%", y: "18%", delay: 0, size: 30 },
  { Icon: Wifi, x: "88%", y: "12%", delay: 0.5, size: 26 },
  { Icon: HardDrive, x: "78%", y: "72%", delay: 1, size: 28 },
  { Icon: Terminal, x: "12%", y: "68%", delay: 1.5, size: 24 },
  { Icon: Monitor, x: "45%", y: "88%", delay: 0.8, size: 22 },
  { Icon: Wrench, x: "92%", y: "45%", delay: 1.2, size: 26 },
  { Icon: Zap, x: "25%", y: "35%", delay: 2, size: 20 },
  { Icon: ShieldCheck, x: "70%", y: "30%", delay: 0.3, size: 22 },
];

const TypeWriter = ({ text }: { text: string }) => {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDisplayed(""); setDone(false);
    let i = 0;
    const iv = setInterval(() => { i++; setDisplayed(text.slice(0, i)); if (i >= text.length) { clearInterval(iv); setDone(true); } }, 80);
    return () => clearInterval(iv);
  }, [text]);
  return <span>{displayed}{!done && <span className="inline-block w-0.5 h-[1em] bg-primary ml-0.5 animate-pulse align-middle" />}</span>;
};

const ParticleCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let animId: number;
    const particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number }[] = [];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize(); window.addEventListener("resize", resize);
    for (let i = 0; i < 60; i++) particles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5, size: Math.random() * 2 + 1, opacity: Math.random() * 0.4 + 0.1 });
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const color = "20, 150, 120";
      particles.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fillStyle = `rgba(${color}, ${p.opacity})`; ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const dist = Math.sqrt((p.x - particles[j].x) ** 2 + (p.y - particles[j].y) ** 2);
          if (dist < 120) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(particles[j].x, particles[j].y); ctx.strokeStyle = `rgba(${color}, ${0.08 * (1 - dist / 120)})`; ctx.lineWidth = 0.5; ctx.stroke(); }
        }
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
};

const featureIcons = [Zap, Clock, Users, Heart];
const features = [
  { title: "专业诊断", desc: "由计算机专业同学提供技术支持，精准定位问题" },
  { title: "快速响应", desc: "工单提交后 24 小时内响应，紧急问题优先处理" },
  { title: "灵活方式", desc: "支持线上远程和线下上门两种服务方式" },
  { title: "完全免费", desc: "志愿服务，不收取任何费用" },
];
const flowSteps = [
  { icon: FileText, title: "提交工单", desc: "填写问题信息" },
  { icon: CheckCircle2, title: "工单受理", desc: "志愿者接单处理" },
  { icon: MessageSquare, title: "沟通协商", desc: "确认解决方式" },
  { icon: Heart, title: "问题解决", desc: "完成维修反馈" },
];
const stats = [
  { label: "已服务同学", value: "1200+", suffix: "人" },
  { label: "解决问题", value: "3500+", suffix: "个" },
  { label: "志愿者团队", value: "30+", suffix: "人" },
  { label: "好评率", value: "98", suffix: "%" },
];

const Index = () => {
  const navigate = useNavigate();
  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const urgentCount = announcements.filter((a) => a.priority === "urgent").length;
  const urgentAnn = announcements.find((a) => a.priority === "urgent");
  const [showBanner, setShowBanner] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Load announcements and user on mount
  useEffect(() => {
    announcementApi.getAll().then((res) => {
      setAnnouncements(res.data);
      const urgent = res.data.find((a) => a.priority === "urgent");
      setShowBanner(!!urgent);
    }).catch(() => {});

    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  // Re-check user on focus (e.g. after login in another tab)
  useEffect(() => {
    const onFocus = () => {
      const stored = localStorage.getItem("user");
      setUser(stored ? JSON.parse(stored) : null);
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const handleProtectedLink = (path: string) => {
    const stored = localStorage.getItem("user");
    if (stored) { navigate(path); } else { navigate("/user/login"); }
  };
  return (
    <div className="relative min-h-screen bg-background overflow-x-hidden">
      <ParticleCanvas />
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "50px 50px" }} />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[700px] rounded-full bg-primary/5 blur-[150px] pointer-events-none" />
      <div className="absolute top-[60%] right-0 w-[500px] h-[500px] rounded-full bg-accent/5 blur-[120px] pointer-events-none" />

      {floatingIcons.map(({ Icon, x, y, delay, size }, i) => (
        <motion.div key={i} className="absolute text-primary/[0.08] pointer-events-none hidden md:block" style={{ left: x, top: y }} animate={{ y: [0, -25, 0], rotate: [0, 15, -15, 0], opacity: [0.08, 0.15, 0.08] }} transition={{ duration: 7, delay, repeat: Infinity, ease: "easeInOut" }}><Icon size={size} /></motion.div>
      ))}

      <div className="relative z-10">
        {/* 导航 */}
        <header className="fixed top-0 w-full z-50 backdrop-blur-xl bg-background/80 border-b border-border/50">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <motion.img src={collegeLogo} alt="Logo" className="w-9 h-9 rounded-full object-cover ring-2 ring-primary/20" whileHover={{ scale: 1.1, rotate: 10 }} />
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-foreground leading-tight">计算机工程学院</p>
                <p className="text-xs text-muted-foreground">电脑义诊志愿服务</p>
              </div>
            </Link>
            <div className="flex items-center gap-1">
              <Link to="/notices" className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover:bg-muted">公告</Link>
              <button onClick={() => setShowAnnouncements(!showAnnouncements)} className="relative text-sm text-muted-foreground hover:text-foreground transition-colors px-2 py-1.5 rounded-md hover:bg-muted">
                <Bell className="w-5 h-5" />
                {urgentCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">{urgentCount}</span>}
              </button>
              {user ? (
                <Link to="/user/dashboard" className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors px-3 py-1.5 rounded-md hover:bg-muted">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="hidden sm:inline">{user.name}</span>
                </Link>
              ) : (
                <Link to="/user/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover:bg-muted">登录</Link>
              )}
              <Link to="/admin/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover:bg-muted hidden sm:block">管理入口</Link>
            </div>
          </div>

          {/* 公告面板 */}
          <AnimatePresence>
            {showAnnouncements && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}
                className="absolute right-4 top-[58px] w-96 max-h-[70vh] overflow-auto rounded-2xl border border-border/60 bg-card shadow-2xl shadow-primary/10 z-50">
                <div className="sticky top-0 bg-card/95 backdrop-blur-sm p-4 border-b border-border/50 flex items-center justify-between">
                  <h3 className="font-semibold text-foreground flex items-center gap-2"><Megaphone className="w-4 h-4 text-primary" /> 公告通知</h3>
                  <button onClick={() => setShowAnnouncements(false)} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
                </div>
                <div className="p-3 space-y-2">
                  {announcements.slice(0, 5).map((ann) => (
                    <Link key={ann.id} to={`/notices?id=${ann.id}`} onClick={() => setShowAnnouncements(false)}
                      className={`block p-3 rounded-xl border transition-colors hover:bg-muted/50 ${ann.priority === "urgent" ? "border-destructive/30 bg-destructive/5" : ann.priority === "important" ? "border-primary/30 bg-primary/5" : "border-border/50 bg-muted/30"}`}>
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        {ann.pinned && <Pin className="w-3 h-3 text-primary shrink-0" />}
                        {ann.priority === "urgent" && <AlertTriangle className="w-3 h-3 text-destructive shrink-0" />}
                        <span className="text-sm font-medium text-foreground">{ann.title}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{ann.summary || ann.content}</p>
                      <p className="text-[10px] text-muted-foreground mt-1.5">{new Date(ann.createdAt).toLocaleDateString("zh-CN")} · {ann.publishedBy}</p>
                    </Link>
                  ))}
                </div>
                <Link to="/notices" onClick={() => setShowAnnouncements(false)}
                  className="block p-3 text-center text-sm text-primary hover:bg-muted/50 border-t border-border/50 font-medium">
                  查看全部公告 →
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* 紧急公告横幅 */}
        <AnimatePresence>
          {showBanner && urgentAnn && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="fixed top-14 w-full z-40 bg-destructive/95 text-destructive-foreground backdrop-blur-sm">
              <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 shrink-0 animate-pulse" />
                <p className="text-sm font-medium flex-1 truncate"><span className="font-bold mr-2">{urgentAnn.title}</span>{urgentAnn.content}</p>
                <button onClick={() => setShowBanner(false)} className="shrink-0 hover:bg-destructive-foreground/10 rounded p-0.5"><X className="w-4 h-4" /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* HERO */}
        <section className="min-h-screen flex flex-col items-center justify-center px-4 pt-24">
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, type: "spring" }} className="mb-8 relative">
            <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl animate-pulse" />
            <img src={collegeLogo} alt="Logo" className="relative w-32 h-32 rounded-full object-cover ring-4 ring-primary/30 shadow-2xl" />
            <motion.div className="absolute -inset-4 rounded-full border-2 border-dashed border-primary/20" animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} />
            <motion.div className="absolute -inset-8 rounded-full border border-primary/10" animate={{ rotate: -360 }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }} />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <motion.div key={deg} className="absolute w-2 h-2 rounded-full bg-primary/40" style={{ top: "50%", left: "50%", transform: `rotate(${deg}deg) translateY(-80px) translate(-50%, -50%)` }} animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 2, delay: deg / 360, repeat: Infinity }} />
            ))}
          </motion.div>

          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, delay: 0.3 }} className="text-center mb-10 max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-5 font-display">
              <span className="text-foreground text-glow">电脑义诊</span>
              <br />
              <span className="text-flow-gradient">志愿服务平台</span>
            </h1>
            <motion.p className="text-base md:text-lg text-muted-foreground leading-relaxed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
              <TypeWriter text="重庆人文科技学院 · 计算机工程学院" />
            </motion.p>
            <motion.p className="text-base md:text-lg text-muted-foreground mt-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
              免费为全校同学提供专业的电脑问题诊断与维修服务
            </motion.p>
          </motion.div>

          {/* 入口卡片 */}
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.5 }} className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-lg mb-16">
            <div onClick={() => handleProtectedLink("/user/submit")} className="group cursor-pointer">
              <motion.div whileHover={{ y: -6, scale: 1.02 }} whileTap={{ scale: 0.98 }} className="relative overflow-hidden rounded-2xl border border-primary/20 bg-card p-6 transition-shadow duration-300 hover:shadow-2xl hover:shadow-primary/10">
                <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-[2] transition-transform duration-700" />
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-primary/5 rounded-full translate-y-1/2 -translate-x-1/2 group-hover:scale-[3] transition-transform duration-700 delay-100" />
                <div className="relative">
                  <motion.div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4" whileHover={{ rotate: 12 }}><Monitor className="w-6 h-6 text-primary" /></motion.div>
                  <h3 className="text-lg font-bold text-foreground mb-1">我要报修</h3>
                  <p className="text-sm text-muted-foreground mb-3">提交电脑问题，获取专业帮助</p>
                  <div className="flex items-center text-sm font-medium text-primary">立即提交 <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-2 transition-transform" /></div>
                </div>
              </motion.div>
            </div>
            <div onClick={() => handleProtectedLink("/user/dashboard")} className="group cursor-pointer">
              <motion.div whileHover={{ y: -6, scale: 1.02 }} whileTap={{ scale: 0.98 }} className="relative overflow-hidden rounded-2xl border border-accent/20 bg-card p-6 transition-shadow duration-300 hover:shadow-2xl hover:shadow-accent/10">
                <div className="absolute top-0 right-0 w-40 h-40 bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-[2] transition-transform duration-700" />
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-accent/5 rounded-full translate-y-1/2 -translate-x-1/2 group-hover:scale-[3] transition-transform duration-700 delay-100" />
                <div className="relative">
                  <motion.div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4" whileHover={{ rotate: -12 }}><Search className="w-6 h-6 text-accent" /></motion.div>
                  <h3 className="text-lg font-bold text-foreground mb-1">查询进度</h3>
                  <p className="text-sm text-muted-foreground mb-3">登录后查看我的工单与进度</p>
                  <div className="flex items-center text-sm font-medium text-accent">去查询 <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-2 transition-transform" /></div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* 统计 */}
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.7 }} className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full max-w-3xl mb-12">
            {stats.map((stat, i) => (
              <motion.div key={stat.label} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, delay: 0.8 + i * 0.1, type: "spring" }} whileHover={{ scale: 1.08 }} className="text-center p-4 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50">
                <p className="text-3xl md:text-4xl font-bold text-foreground">{stat.value}<span className="text-primary text-lg">{stat.suffix}</span></p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-muted-foreground/40"><ArrowRight className="w-5 h-5 rotate-90" /></motion.div>
        </section>

        {/* 特色 */}
        <section className="py-24 px-4">
          <div className="max-w-5xl mx-auto">
            <motion.div initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6 }} className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">为什么选择我们？</h2>
              <p className="text-muted-foreground max-w-lg mx-auto">计算机工程学院技术团队，为你的电脑保驾护航</p>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((f, i) => {
                const FIcon = featureIcons[i];
                return (
                  <motion.div key={f.title} initial={{ y: 50, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.5, delay: i * 0.1 }} whileHover={{ y: -8 }} className="group p-6 rounded-2xl bg-card border border-border/60 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300"><FIcon className="w-6 h-6" /></div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 最新公告 & 知识分享 */}
        <section className="py-24 px-4 bg-muted/30">
          <div className="max-w-5xl mx-auto">
            <motion.div initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6 }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">公告 & 知识分享</h2>
              <p className="text-muted-foreground">最新通知和实用电脑维护知识</p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {announcements.slice(0, 4).map((ann, i) => {
                const isKnowledge = ann.category === "knowledge";
                return (
                  <motion.div key={ann.id} initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}>
                    <Link to={`/notices?id=${ann.id}`} className="block group">
                      <div className={`p-5 rounded-2xl border bg-card transition-all duration-200 hover:shadow-lg hover:shadow-primary/5 h-full ${ann.priority === "urgent" ? "border-destructive/30" : ann.priority === "important" ? "border-primary/30" : "border-border/60"} hover:border-primary/30`}>
                        {ann.priority === "urgent" && <div className="h-0.5 -mt-5 -mx-5 mb-4 rounded-t-2xl bg-gradient-to-r from-destructive to-destructive/50" />}
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isKnowledge ? "bg-accent/10" : "bg-primary/10"}`}>
                            {ann.priority === "urgent" ? <AlertTriangle className="w-5 h-5 text-destructive" /> : isKnowledge ? <BookOpen className="w-5 h-5 text-accent" /> : <Megaphone className="w-5 h-5 text-primary" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              {ann.pinned && <Pin className="w-3 h-3 text-primary shrink-0" />}
                              <h4 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors truncate">{ann.title}</h4>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{ann.summary || ann.content}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] text-muted-foreground">{new Date(ann.createdAt).toLocaleDateString("zh-CN")}</span>
                              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
            <motion.div initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="text-center mt-8">
              <Link to="/notices">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-primary/20 bg-card text-primary font-medium hover:bg-primary/5 transition-colors">
                  查看全部公告 <ArrowRight className="w-4 h-4" />
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* 服务流程 */}
        <section className="py-24 px-4">
          <div className="max-w-4xl mx-auto">
            <motion.h2 initial={{ y: 30, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="text-3xl md:text-4xl font-bold text-foreground text-center mb-16">服务流程</motion.h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
              <div className="hidden md:block absolute top-10 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20" />
              {flowSteps.map((step, i) => (
                <motion.div key={step.title} initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.15 }} className="text-center relative">
                  <motion.div whileHover={{ scale: 1.15, rotate: 5 }} className="mx-auto w-20 h-20 rounded-2xl bg-card border-2 border-primary/20 flex items-center justify-center mb-4 shadow-lg relative z-10">
                    <step.icon className="w-8 h-8 text-primary" />
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">{i + 1}</div>
                  </motion.div>
                  <h4 className="font-semibold text-foreground mb-1">{step.title}</h4>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 px-4">
          <motion.div initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">电脑有问题？</h2>
            <p className="text-lg text-muted-foreground mb-8">别犹豫，立即提交工单，我们的志愿者团队将尽快为你服务！</p>
            <motion.button onClick={() => handleProtectedLink("/user/submit")} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-primary text-primary-foreground font-semibold text-lg shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-shadow">
              立即报修 <ArrowRight className="w-5 h-5" />
            </motion.button>
          </motion.div>
        </section>

        <footer className="border-t border-border/50 py-8 text-center">
          <p className="text-xs text-muted-foreground">© 2026 重庆人文科技学院 · 计算机工程学院 · 电脑义诊志愿服务团队</p>
          <p className="text-xs text-muted-foreground mt-2">教师团队: 冉无悔、向桂花、蔡雨书 | 学生团队: 林星宇、范宇硕、孙旭豪</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
