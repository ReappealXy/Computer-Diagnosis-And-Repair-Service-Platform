import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Terminal } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { authApi } from "@/api";
import collegeLogo from "@/assets/college-logo.jpg";

const AdminLogin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.adminLogin(username, password);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("admin", JSON.stringify(res.data.admin));
      navigate("/admin/dashboard");
    } catch (err: any) {
      toast({ variant: "destructive", title: "登录失败", description: err.message || "用户名或密码错误" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

      {[
        { Icon: ShieldCheck, x: "15%", y: "25%", delay: 0 },
        { Icon: Terminal, x: "80%", y: "65%", delay: 0.5 },
      ].map(({ Icon, x, y, delay }, i) => (
        <motion.div key={i} className="absolute text-primary/[0.06] pointer-events-none" style={{ left: x, top: y }} animate={{ y: [0, -15, 0], opacity: [0.06, 0.1, 0.06] }} transition={{ duration: 5, delay, repeat: Infinity }}>
          <Icon size={50} />
        </motion.div>
      ))}

      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, type: "spring" }} className="relative w-full max-w-sm">
        <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-2xl shadow-primary/5">
          <div className="p-8">
            <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group">
              <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" /> 返回首页
            </Link>

            <div className="flex items-center gap-3 mb-6">
              <motion.img src={collegeLogo} alt="Logo" className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/20" whileHover={{ rotate: 10 }} />
              <div>
                <h2 className="text-xl font-bold text-foreground font-display">管理员登录</h2>
                <p className="text-xs text-muted-foreground">电脑义诊管理系统</p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="username" className="text-xs">用户名</Label>
                <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="输入学号" required className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label htmlFor="password" className="text-xs">密码</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" required className="mt-1 rounded-xl" />
              </div>
              <Button type="submit" className="w-full rounded-xl h-11 font-semibold shadow-lg shadow-primary/20" disabled={loading}>
                {loading ? "登录中..." : "登录"}
              </Button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
