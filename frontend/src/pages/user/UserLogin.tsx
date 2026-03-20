import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, LogIn, UserPlus, Cpu, Monitor, Terminal, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/api";
import { toast } from "sonner";
import collegeLogo from "@/assets/college-logo.jpg";

const floatingIcons = [
  { Icon: Cpu, x: "8%", y: "20%", delay: 0 },
  { Icon: Monitor, x: "85%", y: "15%", delay: 0.5 },
  { Icon: Terminal, x: "90%", y: "70%", delay: 1 },
  { Icon: Zap, x: "5%", y: "75%", delay: 1.5 },
];

const UserLogin = () => {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [regForm, setRegForm] = useState({ name: "", studentId: "", username: "", phone: "", password: "" });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login(loginForm.username, loginForm.password);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      toast.success(`欢迎回来，${res.data.user.name}！`);
      navigate("/user/dashboard");
    } catch (err: any) {
      toast.error(err.message || "用户名或密码错误");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.register({
        name: regForm.name,
        studentId: regForm.studentId,
        username: regForm.username || regForm.studentId,
        password: regForm.password || regForm.studentId,
        phone: regForm.phone || undefined,
      });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      toast.success(`注册成功，欢迎 ${res.data.user.name}！`);
      navigate("/user/dashboard");
    } catch (err: any) {
      toast.error(err.message || "注册失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden px-4">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-accent/5 blur-[100px] pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />

      {floatingIcons.map(({ Icon, x, y, delay }, i) => (
        <motion.div key={i} className="absolute text-primary/[0.06] pointer-events-none hidden md:block" style={{ left: x, top: y }}
          animate={{ y: [0, -20, 0], opacity: [0.06, 0.12, 0.06] }} transition={{ duration: 6, delay, repeat: Infinity, ease: "easeInOut" }}>
          <Icon size={36} />
        </motion.div>
      ))}

      <div className="absolute top-4 left-4 z-20">
        <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors group">
          <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" /> 返回首页
        </Link>
      </div>

      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, type: "spring" }}
        className="relative w-full max-w-md z-10">
        <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-2xl shadow-primary/5">
          <div className="p-8 pb-0 text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mx-auto w-20 h-20 rounded-full overflow-hidden ring-4 ring-primary/20 mb-4 relative">
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl animate-pulse" />
              <img src={collegeLogo} alt="Logo" className="relative w-full h-full object-cover" />
            </motion.div>
            <h2 className="text-2xl font-bold text-foreground font-display">{isRegister ? "注册账号" : "用户登录"}</h2>
            <p className="text-sm text-muted-foreground mt-1">电脑义诊志愿服务平台</p>
          </div>

          <div className="flex mx-8 mt-6 rounded-xl bg-muted/50 p-1">
            <button onClick={() => setIsRegister(false)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${!isRegister ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
              <LogIn className="w-4 h-4 inline mr-1.5 -mt-0.5" />登录
            </button>
            <button onClick={() => setIsRegister(true)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${isRegister ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
              <UserPlus className="w-4 h-4 inline mr-1.5 -mt-0.5" />注册
            </button>
          </div>

          <AnimatePresence mode="wait">
            {!isRegister ? (
              <motion.form key="login" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }}
                onSubmit={handleLogin} className="p-8 space-y-4">
                <div>
                  <Label htmlFor="username">学号 / 用户名</Label>
                  <Input id="username" required value={loginForm.username} onChange={(e) => setLoginForm((p) => ({ ...p, username: e.target.value }))}
                    placeholder="输入学号或用户名" className="mt-1 rounded-xl" />
                </div>
                <div>
                  <Label htmlFor="password">密码</Label>
                  <Input id="password" type="password" required value={loginForm.password} onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="输入密码" className="mt-1 rounded-xl" />
                </div>
                <Button type="submit" className="w-full rounded-xl h-11 text-base font-semibold shadow-lg shadow-primary/20" disabled={loading}>
                  {loading ? "登录中..." : "登录"}
                </Button>
              </motion.form>
            ) : (
              <motion.form key="register" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }}
                onSubmit={handleRegister} className="p-8 space-y-4">
                <div>
                  <Label htmlFor="reg-name">姓名 *</Label>
                  <Input id="reg-name" required value={regForm.name} onChange={(e) => setRegForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="请输入真实姓名" className="mt-1 rounded-xl" />
                </div>
                <div>
                  <Label htmlFor="reg-sid">学号 *</Label>
                  <Input id="reg-sid" required value={regForm.studentId} onChange={(e) => setRegForm((p) => ({ ...p, studentId: e.target.value }))}
                    placeholder="如：20220114087" className="mt-1 rounded-xl" />
                </div>
                <div>
                  <Label htmlFor="reg-phone">手机号</Label>
                  <Input id="reg-phone" value={regForm.phone} onChange={(e) => setRegForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="选填" className="mt-1 rounded-xl" />
                </div>
                <Button type="submit" className="w-full rounded-xl h-11 text-base font-semibold shadow-lg shadow-primary/20" disabled={loading}>
                  {loading ? "注册中..." : "注册"}
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default UserLogin;
