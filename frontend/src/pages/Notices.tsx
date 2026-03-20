import { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Megaphone, BookOpen, Pin, AlertTriangle, Clock, Search, ChevronRight, Tag, ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { announcementApi } from "@/api";
import type { Announcement, AnnouncementCategory } from "@/api";
import collegeLogo from "@/assets/college-logo.jpg";

const categoryMap = {
  notice: { label: "通知公告", icon: Megaphone, color: "text-primary", bg: "bg-primary/10" },
  knowledge: { label: "知识分享", icon: BookOpen, color: "text-accent", bg: "bg-accent/10" },
};

const priorityMap = {
  normal: { label: "通知", className: "bg-muted text-muted-foreground" },
  important: { label: "重要", className: "bg-primary/10 text-primary border-primary/20" },
  urgent: { label: "紧急", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

const PAGE_SIZE = 10;

const Notices = () => {
  const [searchParams] = useSearchParams();
  const detailId = searchParams.get("id");
  const [activeCategory, setActiveCategory] = useState<AnnouncementCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [detailAnn, setDetailAnn] = useState<Announcement | null>(null);

  useEffect(() => {
    announcementApi.getAll().then((res) => setAnnouncements(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (detailId) {
      announcementApi.getById(Number(detailId)).then((res) => setDetailAnn(res.data)).catch(() => setDetailAnn(null));
    } else {
      setDetailAnn(null);
    }
  }, [detailId]);

  const filtered = useMemo(() => {
    return announcements.filter((ann) => {
      if (activeCategory !== "all" && ann.category !== activeCategory) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return ann.title.toLowerCase().includes(q) || ann.content.toLowerCase().includes(q) || ann.tags?.some((t) => t.includes(q));
      }
      return true;
    });
  }, [announcements, activeCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedItems = filtered.slice((safeCurrentPage - 1) * PAGE_SIZE, safeCurrentPage * PAGE_SIZE);

  // Detail view
  if (detailId) {
    const ann = detailAnn;
    if (!ann) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <Megaphone className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-30" />
            <p className="text-muted-foreground">公告不存在</p>
            <Link to="/notices"><Button variant="outline" className="mt-4 rounded-xl">返回列表</Button></Link>
          </div>
        </div>
      );
    }

    const currentIndex = announcements.findIndex((a) => a.id === ann.id);
    const prevAnn = currentIndex > 0 ? announcements[currentIndex - 1] : null;
    const nextAnn = currentIndex < announcements.length - 1 ? announcements[currentIndex + 1] : null;

    const Cat = categoryMap[ann.category];
    return (
      <div className="min-h-screen bg-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />

        <div className="relative z-10 max-w-3xl mx-auto px-4 py-8">
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
            <Link to="/notices" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group">
              <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" /> 返回公告列表
            </Link>
          </motion.div>

          <motion.article initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
            className="rounded-2xl border border-border/60 bg-card overflow-hidden">
            {ann.priority === "urgent" && <div className="h-1 bg-gradient-to-r from-destructive to-destructive/50" />}
            {ann.priority === "important" && <div className="h-1 bg-gradient-to-r from-primary to-primary/50" />}
            
            <div className="p-8">
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <Badge variant="outline" className={`${Cat.bg} ${Cat.color} rounded-lg`}>
                  <Cat.icon className="w-3 h-3 mr-1" />{Cat.label}
                </Badge>
                {ann.priority !== "normal" && (
                  <Badge variant="outline" className={`${priorityMap[ann.priority].className} rounded-lg`}>{priorityMap[ann.priority].label}</Badge>
                )}
                {ann.pinned && <Pin className="w-3.5 h-3.5 text-primary" />}
              </div>

              <h1 className="text-2xl font-bold text-foreground mb-4 font-display">{ann.title}</h1>
              
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6 pb-6 border-b border-border/50">
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{new Date(ann.createdAt).toLocaleDateString("zh-CN")}</span>
                <span>发布者：{ann.publishedBy}</span>
              </div>

              <div className="prose prose-sm max-w-none text-foreground leading-relaxed dark:prose-invert prose-headings:text-foreground prose-headings:font-semibold prose-h2:text-lg prose-h2:mt-6 prose-h2:mb-3 prose-p:text-foreground/90 prose-strong:text-foreground prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:before:content-none prose-code:after:content-none prose-pre:bg-muted prose-pre:border prose-pre:border-border/50 prose-pre:rounded-xl prose-li:text-foreground/90 prose-ol:text-foreground/90 prose-ul:text-foreground/90">
                <ReactMarkdown>{ann.content}</ReactMarkdown>
              </div>

              {ann.tags && ann.tags.length > 0 && (
                <div className="flex items-center gap-2 mt-8 pt-6 border-t border-border/50">
                  <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                  {ann.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="rounded-lg bg-muted/50 text-muted-foreground">{tag}</Badge>
                  ))}
                </div>
              )}
            </div>
          </motion.article>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}
            className="flex items-stretch gap-4 mt-6">
            {prevAnn ? (
              <Link to={`/notices?id=${prevAnn.id}`} className="flex-1 group p-4 rounded-2xl border border-border/60 bg-card hover:border-primary/20 hover:shadow-md transition-all">
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><ChevronLeft className="w-3 h-3" /> 上一篇</p>
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">{prevAnn.title}</p>
              </Link>
            ) : <div className="flex-1" />}
            {nextAnn ? (
              <Link to={`/notices?id=${nextAnn.id}`} className="flex-1 group p-4 rounded-2xl border border-border/60 bg-card hover:border-primary/20 hover:shadow-md transition-all text-right">
                <p className="text-xs text-muted-foreground mb-1 flex items-center justify-end gap-1">下一篇 <ChevronRight className="w-3 h-3" /></p>
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">{nextAnn.title}</p>
              </Link>
            ) : <div className="flex-1" />}
          </motion.div>
        </div>
      </div>
    );
  }

  const handleCategoryChange = (cat: AnnouncementCategory | "all") => {
    setActiveCategory(cat);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-accent/5 blur-[100px] pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />

      <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src={collegeLogo} alt="Logo" className="w-8 h-8 rounded-full object-cover ring-2 ring-primary/20" />
            <span className="text-sm font-semibold text-foreground hidden sm:inline">电脑义诊</span>
          </Link>
          <div className="flex items-center gap-1 text-sm">
            <Link to="/" className="text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-md hover:bg-muted transition-colors">首页</Link>
            <Link to="/notices" className="text-foreground font-medium px-3 py-1.5 rounded-md bg-muted">公告</Link>
          </div>
        </div>
      </header>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <h1 className="text-3xl font-bold text-foreground font-display mb-2">公告 & 知识分享</h1>
          <p className="text-muted-foreground">了解最新通知，学习电脑维护知识</p>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 }} className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex rounded-xl bg-muted/50 p-1">
            {[
              { key: "all" as const, label: "全部", count: announcements.length },
              { key: "notice" as const, label: "通知公告", count: announcements.filter((a) => a.category === "notice").length },
              { key: "knowledge" as const, label: "知识分享", count: announcements.filter((a) => a.category === "knowledge").length },
            ].map((tab) => (
              <button key={tab.key} onClick={() => handleCategoryChange(tab.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${activeCategory === tab.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                {tab.label}
                <span className={`text-xs px-1.5 rounded-full ${activeCategory === tab.key ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{tab.count}</span>
              </button>
            ))}
          </div>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} placeholder="搜索公告..." className="pl-9 rounded-xl" />
          </div>
        </motion.div>

        <div className="space-y-4">
          {paginatedItems.length === 0 ? (
            <div className="rounded-2xl border border-border/60 bg-card p-16 text-center">
              <Search className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-30" />
              <p className="text-muted-foreground">暂无相关公告</p>
            </div>
          ) : (
            paginatedItems.map((ann, i) => {
              const Cat = categoryMap[ann.category];
              return (
                <motion.div key={ann.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.03 }}>
                  <Link to={`/notices?id=${ann.id}`} className="block group">
                    <div className={`p-5 rounded-2xl border bg-card relative overflow-hidden transition-all duration-200 hover:shadow-lg hover:shadow-primary/5 ${ann.priority === "urgent" ? "border-destructive/30 hover:border-destructive/50" : ann.priority === "important" ? "border-primary/30 hover:border-primary/50" : "border-border/60 hover:border-primary/20"}`}>
                      {ann.priority === "urgent" && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-destructive to-destructive/50" />}
                      {ann.priority === "important" && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary/50" />}
                      
                      <div className="flex items-start gap-4">
                        <div className={`w-11 h-11 rounded-xl ${Cat.bg} flex items-center justify-center shrink-0`}>
                          {ann.priority === "urgent" ? <AlertTriangle className="w-5 h-5 text-destructive" /> : <Cat.icon className={`w-5 h-5 ${Cat.color}`} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            {ann.pinned && <Pin className="w-3.5 h-3.5 text-primary shrink-0" />}
                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{ann.title}</h3>
                          </div>
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className={`${Cat.bg} ${Cat.color} rounded-lg text-xs`}>{Cat.label}</Badge>
                            {ann.priority !== "normal" && (
                              <Badge variant="outline" className={`${priorityMap[ann.priority].className} rounded-lg text-xs`}>{priorityMap[ann.priority].label}</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">{ann.summary || ann.content}</p>
                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span>{ann.publishedBy}</span>
                              <span>{new Date(ann.createdAt).toLocaleDateString("zh-CN")}</span>
                              {ann.tags && ann.tags.slice(0, 2).map((tag) => (
                                <Badge key={tag} variant="outline" className="rounded-lg text-[10px] px-1.5 py-0 bg-muted/50">{tag}</Badge>
                              ))}
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })
          )}
        </div>

        {totalPages > 1 && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-2 mt-8">
            <Button variant="outline" size="sm" className="rounded-xl" disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>
              <ChevronLeft className="w-4 h-4 mr-1" /> 上一页
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button key={page} onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${page === safeCurrentPage ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
                  {page}
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" className="rounded-xl" disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}>
              下一页 <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </motion.div>
        )}

        <p className="text-center text-xs text-muted-foreground mt-4">
          共 {filtered.length} 条公告{totalPages > 1 && `，第 ${safeCurrentPage}/${totalPages} 页`}
        </p>
      </div>
    </div>
  );
};

export default Notices;
