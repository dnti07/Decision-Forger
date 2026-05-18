import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, 
  Trash2, 
  ChevronRight, 
  Sparkles, 
  BrainCircuit, 
  TrendingUp, 
  AlertCircle, 
  Coins, 
  CheckCircle2, 
  XCircle,
  BarChart3,
  Lightbulb,
  ArrowLeft,
  Compass,
  Zap,
  Target,
  ShieldCheck,
  Command
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { cn } from "@/src/lib/utils";

interface OptionAnalysis {
  name: string;
  confidenceScore: number;
  pros: string[];
  cons: string[];
  longTermImpact: string;
  emotionalBias: string;
  opportunityCost: string;
  strategicAdvice: string;
}

interface AnalysisResult {
  decisionSummary: string;
  options: OptionAnalysis[];
  finalRecommendation: string;
}

const STAGGER_CHILD = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

export default function App() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const addOption = () => setOptions([...options, ""]);
  const removeOption = (index: number) => {
    if (options.length > 2) {
      const newOptions = [...options];
      newOptions.splice(index, 1);
      setOptions(newOptions);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const performAnalysis = async () => {
    if (!question.trim() || options.some(opt => !opt.trim())) {
      setError("Strategic parameters incomplete. Please define the decision and all viable paths.");
      return;
    }
    setError(null);
    setIsAnalyzing(true);
    try {
      const resp = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, options: options.filter(o => o.trim()) }),
      });
      if (!resp.ok) throw new Error("Analysis engine failure.");
      const data = await resp.json();
      setResult(data);
    } catch (err) {
      setError("The analysis core is currently unresponsive. Re-attempt the forge in a moment.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const chartData = useMemo(() => {
    if (!result) return [];
    return result.options.map(opt => ({
      name: opt.name,
      score: opt.confidenceScore
    }));
  }, [result]);

  const reset = () => {
    setResult(null);
    setError(null);
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-zinc-300 font-sans selection:bg-zinc-800 selection:text-white pb-24">
      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-zinc-900/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-zinc-900/40 rounded-full blur-[120px]" />
      </div>

      <header className="relative z-10 w-full max-w-5xl mx-auto pt-16 pb-12 px-6 flex flex-col items-center text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-3 mb-4"
        >
          <div className="p-2.5 bg-white/5 border border-white/10 rounded-xl shadow-2xl backdrop-blur-sm">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-[0.2em] uppercase text-zinc-100 flex items-center gap-3">
             Decision Forge
          </h1>
        </motion.div>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-zinc-500 font-mono text-[10px] uppercase tracking-[0.3em]"
        >
          Analytical Intelligence • Strategic Clarity
        </motion.p>
      </header>

      <main className="relative z-10 w-full max-w-3xl mx-auto px-6">
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.section
              key="input"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="space-y-12"
            >
              {/* Decision Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                  <Command className="w-4 h-4 text-zinc-500" />
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Inquiry Parameters</span>
                </div>
                <div className="glass-dark p-8 rounded-[2rem] glow-subtle group focus-within:border-white/30 focus-within:ring-1 focus-within:ring-white/10 focus-within:shadow-[0_0_30px_-10px_rgba(255,255,255,0.1)] transition-all duration-500">
                  <textarea
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Describe the decision landscape..."
                    className="w-full text-2xl font-medium bg-transparent border-none p-0 focus:ring-0 placeholder:text-zinc-700 resize-none min-h-[120px] text-zinc-100 leading-tight"
                  />
                </div>
              </div>

              {/* Options Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 px-1">
                  <Target className="w-4 h-4 text-zinc-500" />
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Potential Trajectories</span>
                </div>
                <div className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {options.map((option, idx) => (
                      <motion.div 
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        key={idx} 
                        className="group flex items-center gap-3"
                      >
                        <div className="flex-1 relative">
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => handleOptionChange(idx, e.target.value)}
                            placeholder={`Strategy Alpha 0${idx + 1}`}
                            className="w-full bg-white/5 border border-white/5 px-6 py-5 rounded-2xl focus:border-white/30 focus:bg-white/[0.08] focus:ring-1 focus:ring-white/5 focus:shadow-[0_0_20px_-10px_rgba(255,255,255,0.1)] transition-all duration-500 outline-none text-zinc-200 placeholder:text-zinc-700"
                          />
                          {options.length > 2 && (
                            <button
                              onClick={() => removeOption(idx)}
                              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-zinc-600 hover:text-red-400/80 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {options.length < 5 && (
                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={addOption}
                      className="w-full py-5 border border-dashed border-white/5 rounded-2xl text-zinc-600 hover:border-white/10 hover:text-zinc-400 hover:bg-white/[0.02] transition-all flex items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-widest"
                    >
                      <Plus className="w-4 h-4" /> Add Trajectory
                    </motion.button>
                  )}
                </div>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 bg-red-950/20 border border-red-500/20 rounded-2xl flex items-center gap-4 text-red-400 text-sm backdrop-blur-md"
                >
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  {error}
                </motion.div>
              )}

              <button
                onClick={performAnalysis}
                disabled={isAnalyzing}
                className={cn(
                  "w-full py-6 rounded-3xl font-bold uppercase tracking-[0.2em] text-xs transition-all flex items-center justify-center gap-4 group relative overflow-hidden",
                  isAnalyzing 
                    ? "bg-zinc-900 border border-white/5 text-zinc-600 cursor-not-allowed" 
                    : "bg-white text-black hover:bg-zinc-200 shadow-[0_0_40px_-10px_rgba(255,255,255,0.2)] active:scale-[0.98]"
                )}
              >
                {isAnalyzing ? (
                  <>
                    <Zap className="w-4 h-4 animate-pulse" />
                    Synthesizing Logic
                  </>
                ) : (
                  <>
                    Initialize Forge
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </motion.section>
          ) : (
            <motion.section
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-10 pb-20"
            >
              <button 
                onClick={reset}
                className="group flex items-center gap-2 text-zinc-500 hover:text-zinc-200 transition-colors font-bold text-[10px] uppercase tracking-widest"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                Refactor Parameters
              </button>

              <div className="glass p-10 rounded-[2.5rem] border border-white/5 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                   <BrainCircuit className="w-32 h-32" />
                </div>
                <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  Executive Abstract
                </h2>
                <div className="prose prose-invert relative z-10 leading-relaxed text-zinc-400">
                   <ReactMarkdown>{result.decisionSummary}</ReactMarkdown>
                </div>
              </div>

              <div className="glass-dark p-10 rounded-[2.5rem] border border-white/5 h-[360px] shadow-2xl flex flex-col">
                <div className="flex items-center justify-between mb-8">
                   <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.3em]">Trajectory Confidence</h3>
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-mono text-emerald-500/80 uppercase">Optimization Active</span>
                   </div>
                </div>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 40, top: 0, bottom: 0 }}>
                      <XAxis type="number" hide domain={[0, 100]} />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        width={120} 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#71717a', fontSize: 10, fontWeight: 700, letterSpacing: '0.05em' }}
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-zinc-100 text-black px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter">
                                {payload[0].value}% Confidence
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="score" radius={[0, 10, 10, 0]} barSize={24} background={{ fill: 'rgba(255,255,255,0.02)', radius: [0, 10, 10, 0] }}>
                        {chartData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.score > 70 ? '#10b981' : '#ffffff'} 
                            fillOpacity={0.8}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-2 px-1">
                  <Compass className="w-4 h-4 text-zinc-500" />
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Detailed Analysis Matrix</span>
                </div>
                {result.options.map((opt, i) => (
                  <ExpandableCard key={i} analysis={opt} index={i} />
                ))}
              </div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white text-black p-12 rounded-[3rem] shadow-[0_40px_100px_-20px_rgba(255,255,255,0.1)] relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-white" />
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-black rounded-xl">
                    <Sparkles className="w-5 h-5 text-zinc-100" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">The Strategist's Conclusion</h3>
                </div>
                <div className="prose prose-zinc leading-relaxed text-zinc-800 font-medium">
                  <ReactMarkdown>{result.finalRecommendation}</ReactMarkdown>
                </div>
              </motion.div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="w-full py-12 flex justify-center opacity-20 hover:opacity-100 transition-opacity">
        <p className="text-[10px] font-mono tracking-[0.5em] uppercase">Forging Clarity Out of Complexity</p>
      </footer>
    </div>
  );
}

function ExpandableCard({ analysis, index }: { analysis: OptionAnalysis; index: number }) {
  const [expanded, setExpanded] = useState(index === 0);

  return (
    <motion.div 
      variants={STAGGER_CHILD}
      className={cn(
        "bg-zinc-900/40 rounded-[2rem] border transition-all duration-500 overflow-hidden",
        expanded ? "border-white/10 shadow-2xl bg-zinc-900/60" : "border-white/5 hover:border-white/10 shadow-sm"
      )}
    >
      <button 
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-8 text-left group"
      >
        <div className="flex items-center gap-6">
          <span className="font-mono text-[10px] text-zinc-600 font-bold tracking-tighter">0{index + 1}</span>
          <h4 className="text-lg font-semibold text-zinc-200 tracking-tight">{analysis.name}</h4>
        </div>
        <div className="flex items-center gap-6">
           <div className="hidden sm:flex flex-col items-end">
              <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest mb-1">Confidence</span>
              <span className={cn(
                "text-xs font-black",
                analysis.confidenceScore > 70 ? "text-emerald-500" : "text-zinc-400"
              )}>
                {analysis.confidenceScore}%
              </span>
           </div>
           <div className={cn(
             "p-2 rounded-full transition-all duration-500",
             expanded ? "bg-white text-black rotate-90" : "bg-white/5 text-zinc-500 group-hover:bg-white/10"
           )}>
              <ChevronRight className="w-4 h-4" />
           </div>
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="p-10 pt-0 space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <h5 className="text-[10px] uppercase tracking-[0.2em] font-black text-emerald-500 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Logical Pros
                  </h5>
                  <ul className="space-y-4">
                    {analysis.pros.map((p, i) => (
                      <li key={i} className="text-sm text-zinc-400 flex gap-4 leading-relaxed">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/20 shrink-0 mt-2 border border-emerald-500/30" /> 
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-6">
                  <h5 className="text-[10px] uppercase tracking-[0.2em] font-black text-red-400 flex items-center gap-2">
                    <XCircle className="w-3.5 h-3.5" /> Identified Constraints
                  </h5>
                  <ul className="space-y-4">
                    {analysis.cons.map((c, i) => (
                      <li key={i} className="text-sm text-zinc-400 flex gap-4 leading-relaxed">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-400/20 shrink-0 mt-2 border border-red-400/30" /> 
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-white/5 pt-12">
                <AnalysisSubSection 
                  icon={<TrendingUp className="w-3.5 h-3.5" />} 
                  title="Futurism Analysis" 
                  subtitle="Impact Horizon"
                  content={analysis.longTermImpact} 
                />
                <AnalysisSubSection 
                  icon={<AlertCircle className="w-3.5 h-3.5" />} 
                  title="Cognitive Guard" 
                  subtitle="Bias Detection"
                  content={analysis.emotionalBias} 
                />
                <AnalysisSubSection 
                  icon={<Coins className="w-3.5 h-3.5" />} 
                  title="Resource Allocation" 
                  subtitle="Opportunity Cost"
                  content={analysis.opportunityCost} 
                />
              </div>

              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-black/40 border border-white/5 p-6 rounded-2xl flex gap-6 mt-4"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="space-y-2">
                  <span className="text-[9px] uppercase tracking-[0.2em] font-black text-zinc-500">Core Strategic Insight</span>
                  <p className="text-[13px] italic leading-relaxed text-zinc-300 antialiased">{analysis.strategicAdvice}</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function AnalysisSubSection({ icon, title, subtitle, content }: { icon: React.ReactNode; title: string; subtitle: string; content: string }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1">
        <h5 className="text-[10px] uppercase tracking-[0.2em] font-black text-zinc-500 flex items-center gap-2">
          {icon} {title}
        </h5>
        <span className="text-[8px] font-mono font-bold text-zinc-700 uppercase tracking-widest">{subtitle}</span>
      </div>
      <p className="text-[11px] leading-[1.8] text-zinc-500 font-medium">{content}</p>
    </div>
  );
}
