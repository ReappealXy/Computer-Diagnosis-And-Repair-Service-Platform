import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Eye, Edit3 } from "lucide-react";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

const MarkdownEditor = ({ value, onChange, placeholder = "支持 Markdown 格式...", rows = 8 }: MarkdownEditorProps) => {
  const [mode, setMode] = useState<"edit" | "preview" | "split">("split");

  return (
    <div className="rounded-xl border border-border/60 overflow-hidden bg-card">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-2 border-b border-border/50 bg-muted/30">
        <div className="flex rounded-lg bg-muted/50 p-0.5">
          {[
            { key: "edit" as const, icon: Edit3, label: "编辑" },
            { key: "split" as const, icon: null, label: "分栏" },
            { key: "preview" as const, icon: Eye, label: "预览" },
          ].map((m) => (
            <button
              key={m.key}
              onClick={() => setMode(m.key)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                mode === m.key
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="ml-auto text-[10px] text-muted-foreground">支持 Markdown 语法</span>
      </div>

      {/* Content */}
      <div className={`${mode === "split" ? "grid grid-cols-2 divide-x divide-border/50" : ""}`}>
        {(mode === "edit" || mode === "split") && (
          <Textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            className="border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 resize-none font-mono text-sm"
          />
        )}
        {(mode === "preview" || mode === "split") && (
          <div className={`p-4 overflow-auto ${mode === "preview" ? "" : "max-h-[240px]"}`} style={mode === "split" ? { minHeight: `${rows * 1.5 + 2}rem` } : undefined}>
            {value.trim() ? (
              <div className="prose prose-sm max-w-none text-foreground dark:prose-invert prose-headings:text-foreground prose-headings:font-semibold prose-h2:text-lg prose-h2:mt-4 prose-h2:mb-2 prose-p:text-foreground/90 prose-strong:text-foreground prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:before:content-none prose-code:after:content-none prose-pre:bg-muted prose-pre:border prose-pre:border-border/50 prose-pre:rounded-xl prose-li:text-foreground/90">
                <ReactMarkdown>{value}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">预览区域（输入内容后显示）</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MarkdownEditor;
