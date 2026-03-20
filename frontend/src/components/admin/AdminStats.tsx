import { useMemo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from "recharts";
import { TrendingUp, Clock, CheckCircle, AlertTriangle, Users, Trophy, Medal } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { Ticket } from "@/api";
import { statsApi } from "@/api";

const COLORS = {
  pending: "hsl(36, 95%, 55%)",
  in_progress: "hsl(168, 80%, 38%)",
  completed: "hsl(160, 70%, 40%)",
};

interface Props { tickets: Ticket[]; }

const AdminStats = ({ tickets }: Props) => {
  const [weekData, setWeekData] = useState<Array<{ date: string; 新增工单: number; 已完成: number }>>([]);
  const [leaderboard, setLeaderboard] = useState<Array<{ name: string; 总工单: number; 已完成: number; 处理中: number }>>([]);

  useEffect(() => {
    statsApi.getWeekTrend().then((res) => {
      setWeekData(res.data.map((d) => ({ date: d.date, 新增工单: d.newCount, 已完成: d.completedCount })));
    }).catch(() => {});
    statsApi.getTechWorkload().then((res) => {
      setLeaderboard(res.data.map((d) => ({ name: d.name, 总工单: d.total, 已完成: d.completed, 处理中: d.inProgress })));
    }).catch(() => {});
  }, []);

  const stats = useMemo(() => {
    const pending = tickets.filter((t) => t.status === "pending").length;
    const inProgress = tickets.filter((t) => t.status === "in_progress").length;
    const completed = tickets.filter((t) => t.status === "completed").length;
    const total = tickets.length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const pieData = [
      { name: "待处理", value: pending, color: COLORS.pending },
      { name: "处理中", value: inProgress, color: COLORS.in_progress },
      { name: "已完成", value: completed, color: COLORS.completed },
    ];

    const onlineCount = tickets.filter((t) => t.resolutionMethod === "online").length;
    const offlineCount = tickets.filter((t) => t.resolutionMethod === "offline").length;
    const flexibleCount = tickets.filter((t) => t.resolutionMethod === "flexible").length;
    const methodData = [
      { name: "线上远程", value: onlineCount, color: "hsl(210, 80%, 55%)" },
      { name: "线下上门", value: offlineCount, color: "hsl(36, 95%, 55%)" },
      { name: "都可以", value: flexibleCount, color: "hsl(168, 80%, 38%)" },
    ];

    return { total, pending, inProgress, completed, completionRate, pieData, methodData };
  }, [tickets]);

  // Use leaderboard for tech workload chart too
  const techWorkload = leaderboard;
  const sortedLeaderboard = [...leaderboard].sort((a, b) => b.已完成 - a.已完成 || a.总工单 - b.总工单);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "工单总数", value: stats.total, icon: Users, color: "text-foreground", bg: "bg-card", sub: "累计接收" },
          { label: "待处理", value: stats.pending, icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10", sub: "需要处理" },
          { label: "处理中", value: stats.inProgress, icon: Clock, color: "text-primary", bg: "bg-primary/10", sub: "正在进行" },
          { label: "已完成", value: stats.completed, icon: CheckCircle, color: "text-success", bg: "bg-success/10", sub: "已解决" },
          { label: "完成率", value: `${stats.completionRate}%`, icon: TrendingUp, color: "text-primary", bg: "bg-primary/5", sub: "整体完成率" },
        ].map((item, i) => (
          <motion.div key={item.label} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -4 }} className={`p-5 rounded-2xl border border-border/60 ${item.bg} transition-all`}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <item.icon className={`w-4 h-4 ${item.color} opacity-60`} />
            </div>
            <p className={`text-3xl font-bold ${item.color}`}>{item.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{item.sub}</p>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-border/60 bg-card p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-foreground">工单处理进度</h3>
          <span className="text-sm text-muted-foreground">{stats.completed} / {stats.total} 已完成</span>
        </div>
        <Progress value={stats.completionRate} className="h-3 rounded-full" />
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>待处理 {stats.pending}</span>
          <span>处理中 {stats.inProgress}</span>
          <span>已完成 {stats.completed}</span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }} className="rounded-2xl border border-border/60 bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">状态分布</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart margin={{ top: 20, right: 30, bottom: 10, left: 30 }}>
              <Pie data={stats.pieData} cx="50%" cy="45%" innerRadius={55} outerRadius={95} dataKey="value" label={({ name, value, x, y }) => (
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="text-xs fill-foreground">{`${name}: ${value}`}</text>
              )}>
                {stats.pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ paddingTop: 16 }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="rounded-2xl border border-border/60 bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">期望解决方式</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart margin={{ top: 20, right: 30, bottom: 10, left: 30 }}>
              <Pie data={stats.methodData} cx="50%" cy="45%" outerRadius={95} dataKey="value" label={({ name, value, x, y }) => (
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="text-xs fill-foreground">{`${name}: ${value}`}</text>
              )}>
                {stats.methodData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ paddingTop: 16 }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }} className="rounded-2xl border border-border/60 bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">本周工单趋势</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={weekData}>
              <defs>
                <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(168, 80%, 38%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(168, 80%, 38%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(160, 15%, 88%)" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="新增工单" stroke="hsl(168, 80%, 38%)" fill="url(#colorNew)" strokeWidth={2} />
              <Area type="monotone" dataKey="已完成" stroke="hsl(160, 70%, 40%)" fill="hsl(160, 70%, 40%)" fillOpacity={0.1} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="rounded-2xl border border-border/60 bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">技术人员工作量</h3>
          {techWorkload.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-12">暂无技术人员数据</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={techWorkload} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(160, 15%, 88%)" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={60} />
                <Tooltip />
                <Legend />
                <Bar dataKey="已完成" fill="hsl(160, 70%, 40%)" radius={[0, 4, 4, 0]} stackId="a" />
                <Bar dataKey="处理中" fill="hsl(168, 80%, 38%)" radius={[0, 4, 4, 0]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }} className="rounded-2xl border border-border/60 bg-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-warning" />
          <h3 className="text-lg font-semibold text-foreground">技术人员排行榜</h3>
        </div>
        {sortedLeaderboard.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">暂无数据</p>
        ) : (
          <div className="space-y-3">
            {sortedLeaderboard.map((tech, i) => {
              const medalColors = ["text-yellow-500", "text-gray-400", "text-amber-600"];
              const completionRate = tech.总工单 > 0 ? Math.round((tech.已完成 / tech.总工单) * 100) : 0;
              return (
                <motion.div key={tech.name} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 + i * 0.05 }}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${i === 0 ? "border-warning/30 bg-warning/5" : "border-border/50 bg-muted/30"}`}>
                  <div className="w-8 h-8 flex items-center justify-center shrink-0">
                    {i < 3 ? (
                      <Medal className={`w-6 h-6 ${medalColors[i]}`} />
                    ) : (
                      <span className="text-lg font-bold text-muted-foreground">{i + 1}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground">{tech.name}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>总工单 <span className="text-foreground font-medium">{tech.总工单}</span></span>
                      <span>已完成 <span className="text-success font-medium">{tech.已完成}</span></span>
                      <span>处理中 <span className="text-primary font-medium">{tech.处理中}</span></span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-lg font-bold ${completionRate >= 80 ? "text-success" : completionRate >= 50 ? "text-primary" : "text-warning"}`}>{completionRate}%</p>
                    <p className="text-xs text-muted-foreground">完成率</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminStats;
