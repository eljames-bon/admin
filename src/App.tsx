import React, { useState, useRef, useEffect } from 'react';
import { 
  Menu, 
  Zap, 
  Shield, 
  Cpu, 
  Activity, 
  ChevronRight,
  Send,
  X,
  Circle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { chatWithGemini } from './services/geminiService';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'PROCESSING' | 'ERROR'>('IDLE');
  const [cognitiveLoad, setCognitiveLoad] = useState(82);
  const [flowDepth, setFlowDepth] = useState(9.4);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || status === 'PROCESSING') return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setStatus('PROCESSING');

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const response = await chatWithGemini(input, history);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response || "CORE_ERROR: NULL_RESPONSE",
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, botMessage]);
      setStatus('IDLE');
    } catch (error) {
      console.error(error);
      setStatus('ERROR');
    }
  };

  return (
    <div className="flex h-screen w-full bg-bg-dark text-accent/80 font-mono overflow-hidden relative flowstate-grid">
      <div className="absolute inset-0 bg-gradient-to-b from-accent/5 to-transparent pointer-events-none" />
      
      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="fixed top-0 left-0 h-full w-72 bg-bg-dark border-r border-accent/20 p-6 z-50 flex flex-col"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="text-xs font-bold tracking-[.3em] glow-cyan">SYSTEM_MENU</span>
                <button onClick={() => setIsSidebarOpen(false)}>
                  <X className="w-5 h-5 text-accent/50" />
                </button>
              </div>
              <nav className="flex-1 space-y-2">
                <SidebarLink icon={<Activity className="w-4 h-4" />} label="TELEMETRY" active />
                <SidebarLink icon={<Cpu className="w-4 h-4" />} label="NEURAL_SYNC" />
                <SidebarLink icon={<Shield className="w-4 h-4" />} label="FIREWALL_V4" />
                <SidebarLink icon={<Circle className="w-4 h-4" />} label="SENSORS" />
              </nav>
              <div className="pt-6 border-t border-accent/10">
                <div className="text-[9px] opacity-30">UNIT IDENTIFIER</div>
                <div className="text-sm font-bold glow-cyan">GROUP_07</div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main UI */}
      <main className="flex-1 flex flex-col relative min-w-0 p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full">
        {/* Header */}
        <header className="flex items-center justify-between mb-8 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 border border-accent/20 rounded hover:bg-accent/5 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center glow-border">
                <div className="w-3 h-3 bg-accent rounded-sm shadow-[0_0_10px_#00D1FF]" />
              </div>
              <h1 className="text-2xl font-bold italic tracking-tighter text-white glow-cyan">FLOWSTATE</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_8px_#00D1FF]" />
            <span className="text-[10px] tracking-widest opacity-50 uppercase">Sync_Online</span>
          </div>
        </header>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 shrink-0">
          <ModuleCard 
            icon={<Zap className="w-6 h-6" />}
            title="BURNOUT PREDICTION SYNC"
            desc="Biometric feedback tracking via gaze & cadence. Proactive fatigue mitigation cycles."
          />
          <ModuleCard 
            icon={<Shield className="w-6 h-6" />}
            title="ADAPTIVE FIREWALL V4"
            desc="Intelligent distraction suppression that scales with cognitive throughput intensity."
          />
        </div>

        {/* Central Telemetry Panel */}
        <div className="flex-1 border border-accent/30 bg-accent/5 backdrop-blur-md rounded-lg overflow-hidden flex flex-col relative scanline-effect shadow-2xl mb-6">
          <div className="p-4 border-b border-accent/20 flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-[.3em] uppercase">Real-Time Telemetry</span>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-accent" />
              <div className="w-1.5 h-1.5 rounded-full bg-accent/20" />
              <div className="w-1.5 h-1.5 rounded-full bg-accent/20" />
            </div>
          </div>

          <div className="flex-1 overflow-hidden flex flex-col relative">
            <div className="p-4 flex justify-between items-end shrink-0">
              <div className="space-y-4 w-full max-w-md">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] opacity-60 uppercase">Cognitive_Load // {cognitiveLoad}%</span>
                  <span className="text-[10px] opacity-60 uppercase tracking-widest">Flow_Depth // {flowDepth}</span>
                </div>
                <div className="h-1.5 w-full bg-accent/10 border border-accent/20">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${cognitiveLoad}%` }}
                    className="h-full bg-accent shadow-[0_0_15px_#00D1FF]"
                  />
                </div>
              </div>
              {/* SVG Waveform decoration */}
              <div className="absolute right-4 top-4 h-24 w-32 opacity-20 pointer-events-none">
                <svg viewBox="0 0 100 40" className="w-full h-full stroke-accent fill-none stroke-2">
                  <path d="M0 20 Q 10 5, 20 20 T 40 20 T 60 20 T 80 20 T 100 20" />
                </svg>
              </div>
            </div>

            {/* Chat Display Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-6 py-4 space-y-6 terminal-scroll"
            >
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <div className="w-16 h-16 border border-accent/30 rounded-full flex items-center justify-center motion-safe:animate-pulse">
                    <Zap className="w-8 h-8" />
                  </div>
                  <div className="mt-4 text-xs tracking-widest uppercase font-bold animate-pulse">Processing_Stream...</div>
                </div>
              ) : (
                messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-1"
                  >
                    <div className="flex items-center gap-2 text-[9px] font-bold tracking-widest text-accent/40">
                      <span>{m.role === 'user' ? '>> ANALYST_ACCESS' : '>> GUARDIAN_CMD'}</span>
                      <span className="opacity-20">[{m.timestamp.toLocaleTimeString()}]</span>
                    </div>
                    <div className={`p-3 text-xs leading-relaxed ${m.role === 'user' ? 'text-white/60' : 'text-accent glow-cyan italic border-l border-accent/20 ml-2'}`}>
                      {m.role === 'model' ? `"${m.content}"` : m.content}
                    </div>
                  </motion.div>
                ))
              )}
              {status === 'PROCESSING' && (
                <div className="flex gap-2 p-3 text-xs animate-pulse italic text-accent/50">
                  <span>$</span>
                  <span>EXECUTING_NEURAL_EXPANSION...</span>
                </div>
              )}
            </div>
          </div>

          {/* Command Input Area */}
          <div className="p-4 bg-accent/5 border-t border-accent/20">
            <form onSubmit={handleSend} className="relative group">
              <div className="flex items-center gap-3">
                <span className="text-accent/40 font-bold shrink-0 text-sm">{status === 'PROCESSING' ? '...' : '>>'}</span>
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Input cognitive command..."
                  disabled={status === 'PROCESSING'}
                  className="flex-1 bg-transparent border-none outline-none text-white text-sm focus:ring-0 placeholder:text-accent/20"
                />
                <button 
                  type="submit"
                  disabled={status === 'PROCESSING' || !input.trim()}
                  className="text-accent/60 hover:text-accent disabled:opacity-20 transition-all p-2 bg-accent/5 rounded border border-transparent hover:border-accent/20"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Footer Stats */}
        <footer className="shrink-0 space-y-6">
          <div className="grid grid-cols-3 gap-8">
            <FooterCredit label="PROJECT INTELLIGENCE" name="SARAH CHEN" />
            <FooterCredit label="TACTICAL ARCHITECTURE" name="MARCUS THORNE" />
            <FooterCredit label="STRATEGIC UX" name="ELENA ROSSI" />
          </div>
          
          <div className="flex justify-center">
            <div className="px-10 py-3 bg-accent/5 border border-accent/20 rounded relative">
              <div className="absolute top-1.5 left-1/2 -translate-x-1/2 text-[8px] tracking-[.4em] opacity-40 uppercase">Unit Identifier</div>
              <div className="text-lg font-bold tracking-[.35em] text-accent mt-1 glow-cyan">GROUP_07</div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

function SidebarLink({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-4 px-4 py-3 rounded text-[11px] font-bold tracking-widest transition-all ${
      active ? 'bg-accent/10 text-white border border-accent/20 glow-cyan' : 'text-accent/40 hover:bg-accent/5 hover:text-accent/70'
    }`}>
      {icon}
      {label}
    </button>
  );
}

function ModuleCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex gap-4 p-4 items-start group hover:bg-accent/5 transition-all">
      <div className="w-12 h-12 shrink-0 border border-accent/30 bg-accent/5 rounded flex items-center justify-center group-hover:border-accent text-accent transition-all">
        {icon}
      </div>
      <div className="space-y-1">
        <h3 className="text-xs font-bold tracking-wider text-white group-hover:text-accent transition-all">{title}</h3>
        <p className="text-[10px] leading-relaxed opacity-40 group-hover:opacity-60 transition-all">{desc}</p>
      </div>
    </div>
  );
}

function FooterCredit({ label, name }: { label: string, name: string }) {
  return (
    <div className="space-y-1">
      <div className="text-[8px] tracking-[.3em] opacity-40 uppercase font-bold">{label}</div>
      <div className="text-xs font-bold text-white tracking-widest">{name}</div>
    </div>
  );
}

