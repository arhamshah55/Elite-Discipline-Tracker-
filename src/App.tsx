import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Clock, 
  BookOpen, 
  Dumbbell, 
  Footprints, 
  BarChart3, 
  Settings,
  Timer,
  Plus,
  ChevronRight,
  Trophy,
  Zap,
  Target,
  Instagram,
  UtensilsCrossed,
  Smile
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useDisciplineData } from './hooks/useDisciplineData';
import { Card, Badge, Button, ProgressRing } from './components/UI';
import { CFASubjects, SCORING, CFASession, WorkoutSession, ReadingSession, cn, EXERCISE_LIBRARY } from './types';
import { getPerformanceFeedback } from './services/geminiService';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';

export default function App() {
  const { currentEntry, updateEntry, entries, getRank, currentDate } = useDisciplineData();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tracker' | 'analytics' | 'settings'>('dashboard');
  const [aiFeedback, setAiFeedback] = useState<string>("Analyzing performance...");
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerType, setTimerType] = useState<'cfa' | 'workout' | 'reading' | 'faceNeck' | 'meditation' | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      alert("Installation prompt not available. Please use the 'Add to Home Screen' option in your browser menu.");
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  useEffect(() => {
    const fetchFeedback = async () => {
      const feedback = await getPerformanceFeedback(entries.slice(-7));
      setAiFeedback(feedback);
    };
    if (entries.length > 0) fetchFeedback();
  }, [entries.length]);

  useEffect(() => {
    let interval: any;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const [selectedCFASubject, setSelectedCFASubject] = useState(CFASubjects[0]);
  const [selectedExercise, setSelectedExercise] = useState<string>('');

  useEffect(() => {
    if (currentEntry.workout.selectedExercises.length > 0 && !selectedExercise) {
      setSelectedExercise(currentEntry.workout.selectedExercises[0]);
    }
  }, [currentEntry.workout.selectedExercises]);

  const stopTimer = () => {
    if (!timerType) return;
    const minutes = Math.round(timerSeconds / 60);
    
    if (timerType === 'cfa') {
      const newSession: CFASession = {
        id: crypto.randomUUID(),
        subject: selectedCFASubject,
        minutes,
        type: 'ongoing',
        timestamp: new Date().toISOString()
      };
      updateEntry({
        ...currentEntry,
        cfa: {
          ...currentEntry.cfa,
          sessions: [...currentEntry.cfa.sessions, newSession],
          totalMinutes: currentEntry.cfa.totalMinutes + minutes
        }
      });
    } else if (timerType === 'workout') {
      const newSession: WorkoutSession = {
        id: crypto.randomUUID(),
        category: 'Strength',
        type: selectedExercise || 'General',
        minutes,
        intensity: 7,
        notes: '',
        timestamp: new Date().toISOString()
      };
      updateEntry({
        ...currentEntry,
        workout: {
          ...currentEntry.workout,
          sessions: [...currentEntry.workout.sessions, newSession],
          totalMinutes: currentEntry.workout.totalMinutes + minutes
        }
      });
    } else if (timerType === 'reading') {
      const newSession: ReadingSession = {
        id: crypto.randomUUID(),
        bookTitle: 'Current Book',
        minutes,
        timestamp: new Date().toISOString()
      };
      updateEntry({
        ...currentEntry,
        reading: {
          ...currentEntry.reading,
          sessions: [...currentEntry.reading.sessions, newSession],
          totalMinutes: currentEntry.reading.totalMinutes + minutes
        }
      });
    } else if (timerType === 'faceNeck') {
      updateEntry({
        ...currentEntry,
        faceNeckExercises: {
          ...currentEntry.faceNeckExercises,
          completed: true,
          minutes: currentEntry.faceNeckExercises.minutes + minutes
        }
      });
    } else if (timerType === 'meditation') {
      updateEntry({
        ...currentEntry,
        mentalDiscipline: {
          ...currentEntry.mentalDiscipline,
          meditationMinutes: currentEntry.mentalDiscipline.meditationMinutes + minutes
        }
      });
    }

    setIsTimerRunning(false);
    setTimerSeconds(0);
    setTimerType(null);
  };

  const renderDashboard = () => (
    <div className="space-y-6 pb-24">
      <header className="py-8 flex justify-between items-start">
        <div>
          <p className="text-gold font-mono text-xs uppercase tracking-[0.3em] mb-2">Command Center</p>
          <h1 className="text-4xl font-bold tracking-tighter italic">“Discipline builds what motivation cannot.”</h1>
        </div>
        {deferredPrompt && (
          <Button onClick={handleInstallClick} className="hidden md:flex items-center gap-2 py-2 px-4">
            <Plus size={16} /> Install App
          </Button>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 flex flex-col justify-center items-center py-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
            <motion.div 
              className="h-full gold-gradient" 
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(0, Math.min((currentEntry.score / 140) * 100, 100))}%` }}
            />
          </div>
          <p className="text-white/40 font-mono text-[10px] uppercase tracking-widest mb-4">Today's Discipline Score</p>
          <div className="text-8xl font-black font-mono gold-text-gradient mb-4">
            {currentEntry.score}
          </div>
          <Badge variant="gold">{getRank(currentEntry.score)}</Badge>

          <div className="mt-8 grid grid-cols-3 gap-2 w-full max-w-xs text-[10px] font-mono text-white/40 uppercase">
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>Wake:</span>
              <span className={currentEntry.wakeUp.completed ? "text-gold" : "text-red-500"}>
                {currentEntry.wakeUp.completed ? "+10" : (currentEntry.wakeUp.actual ? "-10" : "0")}
              </span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>CFA:</span>
              <span className={currentEntry.cfa.totalMinutes >= currentEntry.cfa.target ? "text-gold" : (currentEntry.cfa.totalMinutes > 0 ? "text-gold/60" : "text-red-500")}>
                {(() => {
                  const ratio = currentEntry.cfa.totalMinutes / currentEntry.cfa.target;
                  if (ratio >= 1.2) return "+40";
                  if (ratio >= 1.0) return "+30";
                  if (ratio >= 0.5) return "+10";
                  return "-30";
                })()}
              </span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>Gym:</span>
              <span className={currentEntry.workout.totalMinutes >= currentEntry.workout.target ? "text-gold" : (currentEntry.workout.totalMinutes > 0 ? "text-gold/60" : "text-red-500")}>
                {(() => {
                  const ratio = currentEntry.workout.totalMinutes / currentEntry.workout.target;
                  if (ratio >= 1.2) return "+30";
                  if (ratio >= 1.0) return "+20";
                  if (ratio >= 0.5) return "+5";
                  return "-20";
                })()}
              </span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>Food:</span>
              <span className={currentEntry.noJunkFood ? "text-gold" : "text-red-500"}>{currentEntry.noJunkFood ? "+10" : "-10"}</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>Insta:</span>
              <span className={currentEntry.instagramMinutes <= 90 ? "text-gold" : "text-red-500"}>
                {currentEntry.instagramMinutes <= 45 ? "+15" : (currentEntry.instagramMinutes <= 90 ? "+10" : "-15")}
              </span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>Steps:</span>
              <span className={currentEntry.steps.actual >= currentEntry.steps.target ? "text-gold" : (currentEntry.steps.actual >= currentEntry.steps.target * 0.7 ? "text-gold/60" : "text-red-500")}>
                {(() => {
                  const ratio = currentEntry.steps.actual / currentEntry.steps.target;
                  if (ratio >= 1.2) return "+20";
                  if (ratio >= 1.0) return "+15";
                  if (ratio >= 0.7) return "+5";
                  return "-15";
                })()}
              </span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>Mental:</span>
              <span className={(currentEntry.mentalDiscipline.meditationMinutes >= currentEntry.mentalDiscipline.meditationTarget && currentEntry.mentalDiscipline.journalingCompleted) ? "text-gold" : "text-gold/60"}>
                {(() => {
                  let s = 0;
                  if (currentEntry.mentalDiscipline.meditationMinutes >= currentEntry.mentalDiscipline.meditationTarget) s += 5;
                  if (currentEntry.mentalDiscipline.journalingCompleted) s += 5;
                  return `+${s}`;
                })()}
              </span>
            </div>
          </div>

          <div className="mt-8 flex gap-6 overflow-x-auto pb-4 w-full justify-start px-4 no-scrollbar">
            <ProgressRing 
              progress={currentEntry.steps.actual / currentEntry.steps.target} 
              label="Steps" 
              icon={<Footprints size={14} />} 
            />
            <ProgressRing 
              progress={currentEntry.cfa.totalMinutes / currentEntry.cfa.target} 
              label="CFA" 
              icon={<BookOpen size={14} />} 
            />
            <ProgressRing 
              progress={currentEntry.workout.totalMinutes / currentEntry.workout.target} 
              label="Gym" 
              icon={<Dumbbell size={14} />} 
            />
            <ProgressRing 
              progress={currentEntry.reading.totalMinutes / currentEntry.reading.target} 
              label="Read" 
              icon={<Clock size={14} />} 
            />
            <ProgressRing 
              progress={currentEntry.instagramMinutes / SCORING.INSTAGRAM.LIMIT} 
              label="Insta" 
              icon={<Instagram size={14} />} 
            />
            <ProgressRing 
              progress={currentEntry.faceNeckExercises.minutes / currentEntry.faceNeckExercises.target} 
              label="Face" 
              icon={<Smile size={14} />} 
            />
            <ProgressRing 
              progress={currentEntry.mentalDiscipline.meditationMinutes / currentEntry.mentalDiscipline.meditationTarget} 
              label="Zen" 
              icon={<Zap size={14} />} 
            />
          </div>
        </Card>

        <Card title="AI Coach Insight" icon={<Zap className="w-4 h-4" />}>
          <div className="font-mono text-sm leading-relaxed text-white/80 italic">
            "{aiFeedback}"
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatMini label="Wake Up" value={currentEntry.wakeUp.completed ? "ON TIME" : "PENDING"} sub="+10 pts" active={currentEntry.wakeUp.completed} />
        <StatMini label="Steps" value={`${currentEntry.steps.actual}`} sub={`${Math.round((currentEntry.steps.actual / currentEntry.steps.target) * 100)}%`} active={currentEntry.steps.actual >= currentEntry.steps.target} />
        <StatMini label="CFA Study" value={`${(currentEntry.cfa.totalMinutes / 60).toFixed(1)}h`} sub={`Target: ${(currentEntry.cfa.target / 60).toFixed(1)}h`} active={currentEntry.cfa.totalMinutes >= currentEntry.cfa.target} />
        <StatMini label="Workout" value={`${currentEntry.workout.totalMinutes}m`} sub={`Target: ${currentEntry.workout.target}m`} active={currentEntry.workout.totalMinutes >= currentEntry.workout.target} />
        <StatMini label="Junk Food" value={currentEntry.noJunkFood ? "CLEAN" : "FAILED"} sub={currentEntry.noJunkFood ? "+10 pts" : "-10 pts"} active={currentEntry.noJunkFood} />
        <StatMini label="Instagram" value={`${currentEntry.instagramMinutes}m`} sub={`Limit: ${SCORING.INSTAGRAM.LIMIT}m`} active={currentEntry.instagramMinutes <= SCORING.INSTAGRAM.LIMIT} />
        <StatMini label="Face/Neck" value={`${currentEntry.faceNeckExercises.minutes}m`} sub={`Target: ${currentEntry.faceNeckExercises.target}m`} active={currentEntry.faceNeckExercises.completed} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Active Session" icon={<Timer className="w-4 h-4" />}>
          {isTimerRunning ? (
            <div className="flex flex-col items-center">
              <div className="text-5xl font-mono font-bold mb-6">{formatTime(timerSeconds)}</div>
              <div className="flex gap-4">
                <Button onClick={stopTimer} className="bg-red-600 gold-gradient-none text-white">Stop & Save</Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-3 mb-2">
                {timerType === 'cfa' && (
                  <select 
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs font-mono text-gold focus:outline-none"
                    value={selectedCFASubject}
                    onChange={(e) => setSelectedCFASubject(e.target.value)}
                  >
                    {CFASubjects.map(s => <option key={s} value={s} className="bg-card-black">{s}</option>)}
                  </select>
                )}
                {timerType === 'workout' && (
                  <select 
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs font-mono text-gold focus:outline-none"
                    value={selectedExercise}
                    onChange={(e) => setSelectedExercise(e.target.value)}
                  >
                    {currentEntry.workout.selectedExercises.length > 0 ? (
                      currentEntry.workout.selectedExercises.map(e => <option key={e} value={e} className="bg-card-black">{e}</option>)
                    ) : (
                      <option value="" className="bg-card-black">No exercises selected in Settings</option>
                    )}
                  </select>
                )}
              </div>
              <QuickStartBtn icon={<BookOpen />} label="CFA" onClick={() => { setTimerType('cfa'); setIsTimerRunning(true); }} />
              <QuickStartBtn icon={<Dumbbell />} label="Gym" onClick={() => { setTimerType('workout'); setIsTimerRunning(true); }} />
              <QuickStartBtn icon={<Clock />} label="Read" onClick={() => { setTimerType('reading'); setIsTimerRunning(true); }} />
              <QuickStartBtn icon={<Smile />} label="Face" onClick={() => { setTimerType('faceNeck'); setIsTimerRunning(true); }} />
              <QuickStartBtn icon={<Zap />} label="Zen" onClick={() => { setTimerType('meditation'); setIsTimerRunning(true); }} />
            </div>
          )}
        </Card>

        <Card title="Daily Checklist" icon={<Target className="w-4 h-4" />}>
          <div className="space-y-4">
            <CheckItem 
              label="Wake Up (06:00)" 
              checked={currentEntry.wakeUp.completed} 
              onToggle={() => updateEntry({ ...currentEntry, wakeUp: { ...currentEntry.wakeUp, completed: !currentEntry.wakeUp.completed } })} 
            />
            <CheckItem 
              label="No Junk Food" 
              checked={currentEntry.noJunkFood} 
              onToggle={() => updateEntry({ ...currentEntry, noJunkFood: !currentEntry.noJunkFood })} 
            />
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
              <div className="flex items-center gap-3">
                <Instagram className="w-4 h-4 text-gold" />
                <span className="text-sm font-medium">Instagram (min)</span>
              </div>
              <input 
                type="number" 
                className="bg-transparent border-b border-gold/30 w-20 text-right font-mono focus:outline-none"
                value={currentEntry.instagramMinutes}
                onChange={(e) => updateEntry({ ...currentEntry, instagramMinutes: parseInt(e.target.value) || 0 })}
              />
            </div>
            <CheckItem 
              label="Journaling" 
              checked={currentEntry.mentalDiscipline.journalingCompleted} 
              onToggle={() => updateEntry({ ...currentEntry, mentalDiscipline: { ...currentEntry.mentalDiscipline, journalingCompleted: !currentEntry.mentalDiscipline.journalingCompleted } })} 
            />
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
              <div className="flex items-center gap-3">
                <Footprints className="w-4 h-4 text-gold" />
                <span className="text-sm font-medium">Steps</span>
              </div>
              <input 
                type="number" 
                className="bg-transparent border-b border-gold/30 w-20 text-right font-mono focus:outline-none"
                value={currentEntry.steps.actual}
                onChange={(e) => updateEntry({ ...currentEntry, steps: { ...currentEntry.steps, actual: parseInt(e.target.value) || 0 } })}
              />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderAnalytics = () => {
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = subDays(new Date(), 6 - i);
      const entry = entries.find(e => format(new Date(e.date), 'yyyy-MM-dd') === format(d, 'yyyy-MM-dd'));
      return {
        name: format(d, 'EEE'),
        score: entry?.score || 0,
        cfa: (entry?.cfa.totalMinutes || 0) / 60,
        workout: entry?.workout.totalMinutes || 0
      };
    });

    return (
      <div className="space-y-6 pb-24">
        <header className="py-8">
          <h1 className="text-3xl font-bold tracking-tight">Performance Intelligence</h1>
          <p className="text-white/40 font-mono text-xs uppercase mt-2">Data-driven execution analysis</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="Weekly Score Trend">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={last7Days}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0A0A0A', border: '1px solid rgba(212,175,55,0.2)', borderRadius: '8px' }}
                    itemStyle={{ color: '#D4AF37' }}
                  />
                  <Line type="monotone" dataKey="score" stroke="#D4AF37" strokeWidth={3} dot={{ fill: '#D4AF37' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="CFA Study Hours">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={last7Days}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0A0A0A', border: '1px solid rgba(212,175,55,0.2)', borderRadius: '8px' }}
                  />
                  <Bar dataKey="cfa" fill="#D4AF37" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card title="Habit Volatility">
             <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-mono font-bold">12%</div>
                  <div className="text-[10px] text-white/40 uppercase">Low Variance</div>
                </div>
                <div className="w-16 h-16 rounded-full border-4 border-gold/20 border-t-gold flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-gold" />
                </div>
             </div>
          </Card>
          <Card title="Longest Streak">
             <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-mono font-bold">14 Days</div>
                  <div className="text-[10px] text-white/40 uppercase">Relentless Mode</div>
                </div>
                <Trophy className="w-8 h-8 text-gold" />
             </div>
          </Card>
          <Card title="Weakest Link">
             <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-mono font-bold">Steps</div>
                  <div className="text-[10px] text-white/40 uppercase">Needs Attention</div>
                </div>
                <ChevronRight className="w-8 h-8 text-red-500/50" />
             </div>
          </Card>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <AnimatePresence mode="wait">
        {activeTab === 'dashboard' && (
          <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {renderDashboard()}
          </motion.div>
        )}
        {activeTab === 'analytics' && (
          <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {renderAnalytics()}
          </motion.div>
        )}
        {activeTab === 'tracker' && (
          <motion.div key="tracker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <header className="py-8">
              <h1 className="text-3xl font-bold tracking-tight">Execution History</h1>
              <p className="text-white/40 font-mono text-xs uppercase mt-2">Review past performance logs</p>
            </header>
            <div className="space-y-4">
              {entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(entry => (
                <Card key={entry.id} className="flex items-center justify-between py-4">
                  <div>
                    <div className="text-sm font-bold">{format(new Date(entry.date), 'MMMM dd, yyyy')}</div>
                    <div className="text-[10px] text-white/40 font-mono uppercase">{getRank(entry.score)}</div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-xs text-white/40 uppercase font-mono">Score</div>
                      <div className="text-xl font-black text-gold">{entry.score}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-white/40 uppercase font-mono">CFA</div>
                      <div className="text-sm font-bold">{(entry.cfa.totalMinutes / 60).toFixed(1)}h</div>
                    </div>
                  </div>
                </Card>
              ))}
              {entries.length === 0 && (
                <div className="text-center py-20 border border-dashed border-white/10 rounded-xl">
                  <p className="text-white/40 italic">No execution logs found. Start today.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
        {activeTab === 'settings' && (
          <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <header className="py-8">
              <h1 className="text-3xl font-bold tracking-tight">System Configuration</h1>
              <p className="text-white/40 font-mono text-xs uppercase mt-2">Personalize your discipline engine</p>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card title="Wake-up Protocol">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Target Wake-up Time</span>
                    <input 
                      type="time" 
                      className="bg-white/5 border border-white/10 rounded p-2 text-gold font-mono"
                      value={currentEntry.wakeUp.target}
                      onChange={(e) => updateEntry({ ...currentEntry, wakeUp: { ...currentEntry.wakeUp, target: e.target.value } })}
                    />
                  </div>
                  <p className="text-[10px] text-white/40 italic">Failure to meet this protocol results in a -10 point penalty.</p>
                </div>
              </Card>
              <Card title="Module Targets">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Steps Target</span>
                    <input 
                      type="number" 
                      className="bg-white/5 border border-white/10 rounded p-2 text-gold font-mono w-24 text-right"
                      value={currentEntry.steps.target}
                      onChange={(e) => updateEntry({ ...currentEntry, steps: { ...currentEntry.steps, target: parseInt(e.target.value) || 10000 } })}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">CFA Target (min)</span>
                    <input 
                      type="number" 
                      className="bg-white/5 border border-white/10 rounded p-2 text-gold font-mono w-24 text-right"
                      value={currentEntry.cfa.target}
                      onChange={(e) => updateEntry({ ...currentEntry, cfa: { ...currentEntry.cfa, target: parseInt(e.target.value) || 150 } })}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Workout Target (min)</span>
                    <input 
                      type="number" 
                      className="bg-white/5 border border-white/10 rounded p-2 text-gold font-mono w-24 text-right"
                      value={currentEntry.workout.target}
                      onChange={(e) => updateEntry({ ...currentEntry, workout: { ...currentEntry.workout, target: parseInt(e.target.value) || 60 } })}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Reading (min)</span>
                    <input 
                      type="number" 
                      className="bg-white/5 border border-white/10 rounded p-2 text-gold font-mono w-24 text-right"
                      value={currentEntry.reading.target}
                      onChange={(e) => updateEntry({ ...currentEntry, reading: { ...currentEntry.reading, target: parseInt(e.target.value) || 30 } })}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Meditation (min)</span>
                    <input 
                      type="number" 
                      className="bg-white/5 border border-white/10 rounded p-2 text-gold font-mono w-24 text-right"
                      value={currentEntry.mentalDiscipline.meditationTarget}
                      onChange={(e) => updateEntry({ ...currentEntry, mentalDiscipline: { ...currentEntry.mentalDiscipline, meditationTarget: parseInt(e.target.value) || 10 } })}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Face/Neck (min)</span>
                    <input 
                      type="number" 
                      className="bg-white/5 border border-white/10 rounded p-2 text-gold font-mono w-24 text-right"
                      value={currentEntry.faceNeckExercises.target}
                      onChange={(e) => updateEntry({ ...currentEntry, faceNeckExercises: { ...currentEntry.faceNeckExercises, target: parseInt(e.target.value) || 10 } })}
                    />
                  </div>
                </div>
              </Card>
              <Card title="Workout Library Selection" className="md:col-span-2">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {EXERCISE_LIBRARY.map(exercise => {
                    const isSelected = currentEntry.workout.selectedExercises.includes(exercise);
                    return (
                      <button
                        key={exercise}
                        onClick={() => {
                          const newSelection = isSelected 
                            ? currentEntry.workout.selectedExercises.filter(e => e !== exercise)
                            : [...currentEntry.workout.selectedExercises, exercise];
                          updateEntry({ ...currentEntry, workout: { ...currentEntry.workout, selectedExercises: newSelection } });
                        }}
                        className={cn(
                          "px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border",
                          isSelected ? "gold-gradient text-black border-gold" : "bg-white/5 text-white/40 border-white/10 hover:border-white/30"
                        )}
                      >
                        {exercise}
                      </button>
                    );
                  })}
                </div>
              </Card>
              <Card title="Identity & Rank">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full gold-gradient flex items-center justify-center text-black font-black text-xl">
                    {getRank(currentEntry.score).charAt(0)}
                  </div>
                  <div>
                    <div className="text-lg font-bold">{getRank(currentEntry.score)}</div>
                    <div className="text-xs text-white/40">Current Standing</div>
                  </div>
                </div>
              </Card>
              <Card title="Data Management" className="md:col-span-2">
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                      <h4 className="text-sm font-bold mb-1">Export Backup</h4>
                      <p className="text-[10px] text-white/40 mb-4">Download your entire discipline history as a JSON file.</p>
                      <Button 
                        variant="secondary" 
                        className="w-full"
                        onClick={() => {
                          const data = localStorage.getItem('elite_discipline_data');
                          if (!data) return;
                          const blob = new Blob([data], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `elite_discipline_backup_${format(new Date(), 'yyyy-MM-dd')}.json`;
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          URL.revokeObjectURL(url);
                        }}
                      >
                        Download Backup
                      </Button>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold mb-1">Import Backup</h4>
                      <p className="text-[10px] text-white/40 mb-4">Restore your history from a previously exported file.</p>
                      <div className="relative">
                        <input 
                          type="file" 
                          accept=".json"
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              try {
                                const json = JSON.parse(event.target?.result as string);
                                if (Array.isArray(json)) {
                                  localStorage.setItem('elite_discipline_data', JSON.stringify(json));
                                  window.location.reload();
                                } else {
                                  alert('Invalid backup format.');
                                }
                              } catch (err) {
                                alert('Failed to parse backup file.');
                              }
                            };
                            reader.readAsText(file);
                          }}
                        />
                        <Button variant="secondary" className="w-full">Upload & Restore</Button>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-gold/5 border border-gold/20 rounded-lg">
                    <h4 className="text-xs font-bold text-gold uppercase mb-4 flex items-center gap-2">
                      <Plus size={14} /> Android Installation Guide
                    </h4>
                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-gold text-black flex items-center justify-center text-xs font-bold shrink-0">1</div>
                        <p className="text-[10px] text-white/80">Open this URL in <span className="text-white font-bold">Google Chrome</span> on your Android phone.</p>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-gold text-black flex items-center justify-center text-xs font-bold shrink-0">2</div>
                        <p className="text-[10px] text-white/80">Tap the <span className="text-white font-bold">three dots (⋮)</span> in the top-right corner of Chrome.</p>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-gold text-black flex items-center justify-center text-xs font-bold shrink-0">3</div>
                        <p className="text-[10px] text-white/80">Select <span className="text-white font-bold">"Install app"</span>. If you don't see it, select <span className="text-white font-bold">"Add to Home screen"</span>—on most Androids, these are the same thing.</p>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-gold text-black flex items-center justify-center text-xs font-bold shrink-0">4</div>
                        <p className="text-[10px] text-white/80">Confirm the installation. The app will now appear in your <span className="text-white font-bold">App Drawer</span> with its own icon.</p>
                      </div>
                      <div className="mt-4 p-3 bg-white/5 border border-white/5 rounded-lg">
                        <h5 className="text-[10px] font-bold text-white/60 uppercase mb-2">Troubleshooting</h5>
                        <ul className="text-[9px] text-white/40 space-y-1 list-disc pl-4">
                          <li>Ensure you are using <span className="text-white/60">Google Chrome</span>.</li>
                          <li>Make sure you are not in <span className="text-white/60">Incognito mode</span>.</li>
                          <li>If "Install app" is missing, look for <span className="text-white/60">"Add to Home screen"</span>.</li>
                          <li>Refresh the page and wait 5-10 seconds for the prompt to trigger.</li>
                        </ul>
                      </div>
                      {deferredPrompt && (
                        <Button onClick={handleInstallClick} className="w-full mt-2 gold-gradient text-black border-none font-black">
                          Click Here to Install Now
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Bar */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-card-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 flex justify-around items-center z-50 card-shadow">
        <NavBtn active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard />} label="Home" />
        <NavBtn active={activeTab === 'tracker'} onClick={() => setActiveTab('tracker')} icon={<Target />} label="Track" />
        <NavBtn active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} icon={<BarChart3 />} label="Stats" />
        <NavBtn active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings />} label="Setup" />
      </nav>
    </div>
  );
}

function StatMini({ label, value, sub, active }: { label: string, value: string, sub: string, active: boolean }) {
  return (
    <div className={cn(
      "p-4 rounded-xl border transition-all",
      active ? "bg-gold/5 border-gold/20" : "bg-white/5 border-white/5"
    )}>
      <p className="text-[10px] font-mono uppercase tracking-widest text-white/40 mb-1">{label}</p>
      <div className={cn("text-xl font-bold font-mono", active ? "text-gold" : "text-white")}>{value}</div>
      <p className="text-[10px] text-white/20 mt-1">{sub}</p>
    </div>
  );
}

function QuickStartBtn({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center justify-center p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-gold/30 transition-all group"
    >
      <div className="text-white/40 group-hover:text-gold transition-colors mb-2">{icon}</div>
      <span className="text-[10px] font-bold uppercase tracking-widest text-white/60 group-hover:text-white">{label}</span>
    </button>
  );
}

function CheckItem({ label, checked, onToggle }: { label: string, checked: boolean, onToggle: () => void }) {
  return (
    <div 
      onClick={onToggle}
      className={cn(
        "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all",
        checked ? "bg-gold/10 border-gold/30" : "bg-white/5 border-white/5 hover:bg-white/10"
      )}
    >
      <span className={cn("text-sm font-medium", checked ? "text-gold" : "text-white/80")}>{label}</span>
      <div className={cn(
        "w-5 h-5 rounded border flex items-center justify-center transition-all",
        checked ? "bg-gold border-gold" : "border-white/20"
      )}>
        {checked && <div className="w-2 h-2 bg-black rounded-sm" />}
      </div>
    </div>
  );
}

function NavBtn({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all",
        active ? "text-gold bg-gold/5" : "text-white/40 hover:text-white/60"
      )}
    >
      {React.cloneElement(icon as React.ReactElement, { size: 20 })}
      <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
    </button>
  );
}
