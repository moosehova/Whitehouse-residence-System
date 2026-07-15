import React, { useState } from 'react';
import { 
  Sparkles, 
  BrainCircuit, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  Lightbulb,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

export function AIInsights() {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);

  const generateInsight = async (type: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Generate a detailed ${type} report for White House Lodge. Include strategic recommendations based on standard hospitality industry best practices for a luxury lodge in Zambia.`,
          context: {
            currentOccupancy: 78,
            revPAR: 125.50,
            trending: 'up',
            seasonalPhase: 'peak',
            topGuestOrigin: 'Europe/USA'
          }
        }),
      });
      const data = await response.json();
      setInsight(data.insight);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 p-4 md:p-6 lg:p-8 max-w-5xl mx-auto font-sans">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-indigo-600 to-blue-500 rounded-xl text-white shadow-lg">
              <Sparkles size={24} />
            </div>
            AI Strategic Intelligence
          </h1>
          <p className="text-slate-500 mt-1">Enterprise-grade hospitality insights powered by Gemini 1.5 Pro.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { id: 'revenue', title: 'Revenue Forecast', icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { id: 'occupancy', title: 'Occupancy Predictor', icon: BrainCircuit, color: 'text-blue-500', bg: 'bg-blue-50' },
          { id: 'inventory', title: 'Smart Inventory', icon: Lightbulb, color: 'text-amber-500', bg: 'bg-amber-50' },
        ].map((tool) => (
          <motion.button
            key={tool.id}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => generateInsight(tool.id)}
            className="glass-card p-6 text-left group hover:border-blue-300 transition-all"
          >
            <div className={`p-3 rounded-xl ${tool.bg} ${tool.color} w-fit mb-4 group-hover:scale-110 transition-transform`}>
              <tool.icon size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{tool.title}</h3>
            <p className="text-sm text-slate-500 mt-1">Run AI analysis to optimize {tool.id.split('_')[0]} performance.</p>
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass-card p-12 flex flex-col items-center justify-center text-center space-y-4"
          >
            <Loader2 className="text-blue-600 animate-spin" size={40} />
            <div>
              <h3 className="text-xl font-bold text-slate-900">Analyzing Lodge Data...</h3>
              <p className="text-slate-500">Gemini is processing seasonal trends and occupancy patterns.</p>
            </div>
          </motion.div>
        ) : insight ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card overflow-hidden"
          >
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <span className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
                <RefreshCw size={14} className="text-blue-500" /> Insight Generated
              </span>
              <button 
                onClick={() => setInsight(null)}
                className="text-xs text-slate-400 hover:text-slate-600 font-medium"
              >
                Clear Insight
              </button>
            </div>
            <div className="p-8 prose prose-slate max-w-none prose-headings:text-slate-900 prose-headings:font-bold prose-p:text-slate-600 prose-strong:text-slate-900">
              <Markdown>{insight}</Markdown>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-12 border-dashed flex flex-col items-center justify-center text-center text-slate-400"
          >
            <Sparkles size={48} className="mb-4 opacity-20" />
            <p>Select an analysis module above to generate strategic insights.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
