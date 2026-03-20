import { Link } from "react-router-dom";
import { ArrowLeft, FileText, Search, Monitor, Cpu, Wrench } from "lucide-react";
import { motion } from "framer-motion";
import collegeLogo from "@/assets/college-logo.jpg";

const UserHome = () => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-accent/5 blur-[100px] pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />

      {/* 浮动图标 */}
      {[
        { Icon: Cpu, x: "85%", y: "20%", delay: 0 },
        { Icon: Monitor, x: "10%", y: "70%", delay: 0.5 },
        { Icon: Wrench, x: "80%", y: "75%", delay: 1 },
      ].map(({ Icon, x, y, delay }, i) => (
        <motion.div key={i} className="absolute text-primary/[0.06] pointer-events-none hidden md:block" style={{ left: x, top: y }} animate={{ y: [0, -20, 0], opacity: [0.06, 0.12, 0.06] }} transition={{ duration: 6, delay, repeat: Infinity, ease: "easeInOut" }}>
          <Icon size={40} />
        </motion.div>
      ))}

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
          <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-8 group">
            <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" /> 返回首页
          </Link>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.1 }} className="flex items-center gap-4 mb-8">
          <img src={collegeLogo} alt="Logo" className="w-12 h-12 rounded-full object-cover ring-2 ring-primary/20" />
          <div>
            <h1 className="text-2xl font-bold text-foreground font-display">电脑义诊服务</h1>
            <p className="text-muted-foreground text-sm">选择您需要的服务</p>
          </div>
        </motion.div>

        <div className="grid gap-5">
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 }}>
            <Link to="/user/submit" className="group block">
              <motion.div whileHover={{ y: -4, scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative overflow-hidden rounded-2xl border border-primary/20 bg-card p-6 transition-shadow duration-300 hover:shadow-xl hover:shadow-primary/10">
                <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-[2] transition-transform duration-700" />
                <div className="relative flex items-start gap-5">
                  <motion.div whileHover={{ rotate: 10 }} className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0 border border-primary/10">
                    <FileText className="w-7 h-7 text-primary" />
                  </motion.div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground mb-1">提交维修工单</h3>
                    <p className="text-sm text-muted-foreground mb-3">填写电脑问题信息，我们的志愿者将尽快为您处理</p>
                    <div className="flex items-center text-sm font-medium text-primary">
                      开始填写 <motion.span className="ml-1" animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}><ArrowLeft className="w-4 h-4 rotate-180" /></motion.span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>
          </motion.div>

          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.35 }}>
            <Link to="/user/query" className="group block">
              <motion.div whileHover={{ y: -4, scale: 1.01 }} whileTap={{ scale: 0.99 }} className="relative overflow-hidden rounded-2xl border border-accent/20 bg-card p-6 transition-shadow duration-300 hover:shadow-xl hover:shadow-accent/10">
                <div className="absolute top-0 right-0 w-48 h-48 bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-[2] transition-transform duration-700" />
                <div className="relative flex items-start gap-5">
                  <motion.div whileHover={{ rotate: -10 }} className="w-14 h-14 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center shrink-0 border border-accent/10">
                    <Search className="w-7 h-7 text-accent" />
                  </motion.div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground mb-1">查询工单进度</h3>
                    <p className="text-sm text-muted-foreground mb-3">输入工单号查看维修进度与沟通记录</p>
                    <div className="flex items-center text-sm font-medium text-accent">
                      去查询 <motion.span className="ml-1" animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}><ArrowLeft className="w-4 h-4 rotate-180" /></motion.span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>
          </motion.div>
        </div>

        {/* 温馨提示 */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.5 }} className="mt-8 p-4 rounded-xl bg-muted/50 border border-border/50 backdrop-blur-sm">
          <p className="text-xs text-muted-foreground text-center">💡 提交工单后请保存工单号，用于后续查询维修进度</p>
        </motion.div>
      </div>
    </div>
  );
};

export default UserHome;
