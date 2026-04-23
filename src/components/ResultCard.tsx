import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { motion } from "motion/react";
import { Activity, AlertCircle, Volume2, Info, MapPin } from "lucide-react";
import { ClassificationResult } from "@/src/services/geminiService";
import { cn } from "../lib/utils";

interface ResultCardProps {
  result: ClassificationResult;
}

const CATEGORY_COLORS: Record<string, string> = {
  transport: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  human: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  machinery: "text-purple-400 bg-purple-400/10 border-purple-400/20",
  nature: "text-green-400 bg-green-400/10 border-green-400/20",
  alarm: "text-red-400 bg-red-400/10 border-red-400/20",
  music: "text-pink-400 bg-pink-400/10 border-pink-400/20",
  domestic: "text-indigo-400 bg-indigo-400/10 border-indigo-400/20",
  other: "text-slate-400 bg-slate-400/10 border-slate-400/20",
};

const LOUDNESS_LEVELS: Record<string, number> = {
  quiet: 25,
  moderate: 50,
  loud: 75,
  very_loud: 100,
};

export default function ResultCard({ result }: ResultCardProps) {
  const primaryPrediction = result.predictions[0];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6"
    >
      <Card className="relative overflow-hidden border-2 border-[#22d3c844] bg-[#0a0c10] rounded-2xl p-8">
        {/* Glowing accent background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#22d3c808] blur-[100px] pointer-events-none" />

        <div className="flex justify-between items-start mb-8 relative z-10">
          <div className="space-y-1">
            <p className="font-mono text-[10px] text-[#22d3c8] tracking-[0.25em] h-4 uppercase">Primary_Classification</p>
            <h1 className="text-5xl font-black text-white tracking-tighter leading-none">
              {primaryPrediction.label.toUpperCase()}
            </h1>
          </div>
          <div className="text-right">
            <p className="text-5xl font-mono font-bold text-[#22d3c8] leading-none">
              {(primaryPrediction.confidence * 100).toFixed(1)}<span className="text-lg opacity-40">%</span>
            </p>
            <p className="text-[10px] text-white/40 uppercase font-bold tracking-tight font-mono mt-1">Confidence Score</p>
          </div>
        </div>

        <p className="text-lg text-white/70 leading-relaxed mb-10 max-w-2xl font-light italic">
          "{result.description}"
        </p>

        <div className="grid md:grid-cols-2 gap-10 mb-10">
          <div className="space-y-4">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-white/40 font-mono">
              <span className="flex items-center gap-2"><Volume2 className="w-3 h-3 text-[#22d3c8]" /> Estimated Loudness</span>
              <span className="text-[#22d3c8]">{result.estimated_loudness.replace("_", " ")}</span>
            </div>
            <div className="flex gap-1 h-3">
              {[25, 50, 75, 100].map((step) => (
                <div
                  key={step}
                  className={cn(
                    "flex-1 rounded-sm transition-all duration-500",
                    LOUDNESS_LEVELS[result.estimated_loudness] >= step
                      ? "bg-[#22d3c8] shadow-[0_0_8px_rgba(34,211,200,0.5)]"
                      : "bg-white/10"
                  )}
                />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-white/40 font-mono">
              <span className="flex items-center gap-2"><Activity className="w-3 h-3 text-[#22d3c8]" /> Temporal Pattern</span>
              <span className="text-[#22d3c8]">DISSIPATIVE</span>
            </div>
            <div className="h-3 bg-white/5 rounded-sm overflow-hidden">
               <motion.div 
                 initial={{ x: "-100%" }}
                 animate={{ x: "0%" }}
                 transition={{ duration: 1.5, ease: "easeOut" }}
                 className="h-full w-[85%] bg-gradient-to-r from-transparent via-[#22d3c844] to-[#22d3c8]" 
               />
            </div>
          </div>
        </div>

        {/* Secondary Sources */}
        <div className="space-y-6 pt-6 border-t border-white/5">
          <h3 className="font-mono text-[10px] text-white/20 uppercase tracking-[0.25em]">Secondary_Identifications</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {result.predictions.slice(1, 5).map((p, i) => (
              <div key={i} className="flex items-center justify-between bg-white/[0.02] p-3 rounded-lg border border-white/5">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white/80">{p.label}</span>
                  <span className="text-[9px] font-mono text-white/30 truncate">{p.category.toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${p.confidence * 100}%` }}
                      className="h-full bg-white/40 rounded-full" 
                    />
                  </div>
                  <span className="text-[10px] font-mono text-white/50 w-8 text-right">{(p.confidence * 100).toFixed(0)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex gap-4">
          <div className="flex-1 bg-white/5 rounded-xl p-4 flex items-center gap-4 border border-white/5">
            <div className="p-3 rounded-lg bg-white/5">
              <MapPin className="w-5 h-5 text-[#22d3c8]" />
            </div>
            <div>
              <p className="text-[10px] font-mono font-bold text-white/30 uppercase tracking-widest">Urban_Context</p>
              <p className="text-sm font-bold text-white/90">{result.urban_context}</p>
            </div>
          </div>
          <div className="flex-1 bg-white/5 rounded-xl p-4 flex items-center gap-4 border border-white/5">
            <div className="p-3 rounded-lg bg-white/5">
              <Info className="w-5 h-5 text-[#22d3c8]" />
            </div>
            <div>
              <p className="text-[10px] font-mono font-bold text-white/30 uppercase tracking-widest">Kernel_Model</p>
              <p className="text-sm font-bold text-white/90">GEMINI_3_FLASH</p>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
