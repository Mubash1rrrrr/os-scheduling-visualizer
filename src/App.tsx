import { useState, useEffect, useMemo } from 'react';
import { Play, Pause, SkipForward, RotateCcw, Plus, Trash2, Cpu } from 'lucide-react';

import { runSimulation, type Algorithm, type ProcessInput } from './engine/scheduler';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

const INITIAL_PROCESSES: ProcessInput[] = [
  { id: 'P1', arrivalTime: 0, burstTime: 5, color: COLORS[0] },
  { id: 'P2', arrivalTime: 1, burstTime: 3, color: COLORS[1] },
  { id: 'P3', arrivalTime: 2, burstTime: 8, color: COLORS[2] },
  { id: 'P4', arrivalTime: 3, burstTime: 2, color: COLORS[3] },
];

export default function App() {
  const [processes, setProcesses] = useState<ProcessInput[]>(INITIAL_PROCESSES);
  const [algorithm, setAlgorithm] = useState<Algorithm>('RR');
  const [quantum, setQuantum] = useState<number>(2);
  const [arrivalInput, setArrivalInput] = useState<number>(0);
  const [burstInput, setBurstInput] = useState<number>(4);

  const result = useMemo(
    () => runSimulation(processes, algorithm, quantum),
    [processes, algorithm, quantum]
  );

  const comparison = useMemo(
    () => [
      runSimulation(processes, 'FCFS', quantum),
      runSimulation(processes, 'SJF', quantum),
      runSimulation(processes, 'RR', quantum),
    ],
    [processes, quantum]
  );

  const [currentTick, setCurrentTick] = useState<number>(result.totalTime);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    setCurrentTick(result.totalTime);
    setIsPlaying(false);
  }, [result.totalTime, algorithm, quantum]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentTick >= result.totalTime) {
      setIsPlaying(false);
      return;
    }
    const timer = setInterval(() => {
      setCurrentTick((prev) => Math.min(prev + 1, result.totalTime));
    }, 500);
    return () => clearInterval(timer);
  }, [isPlaying, currentTick, result.totalTime]);

  const handleAddProcess = () => {
    const nextNum = processes.length + 1;
    const newProc: ProcessInput = {
      id: `P${nextNum}`,
      arrivalTime: Math.max(0, arrivalInput),
      burstTime: Math.max(1, burstInput),
      color: COLORS[(nextNum - 1) % COLORS.length],
    };
    setProcesses([...processes, newProc]);
  };

  const handleDeleteProcess = (id: string) => {
    setProcesses(processes.filter((p) => p.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <Cpu className="w-8 h-8 text-blue-500" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">OS CPU Scheduling Visualizer</h1>
              <p className="text-sm text-slate-400">
                Interactive Gantt timeline, step debugger, and algorithm benchmark
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {(['FCFS', 'SJF', 'RR'] as Algorithm[]).map((algo) => (
              <button
                key={algo}
                onClick={() => setAlgorithm(algo)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  algorithm === algo
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {algo}
              </button>
            ))}
            {algorithm === 'RR' && (
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
                <span className="text-xs text-slate-400">Quantum:</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={quantum}
                  onChange={(e) => setQuantum(Math.max(1, Number(e.target.value)))}
                  className="w-12 bg-slate-950 border border-slate-700 rounded px-2 py-0.5 text-sm text-center"
                />
              </div>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="font-semibold text-slate-200">Workload Queue</h2>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs text-slate-400">Arrival</label>
                <input
                  type="number"
                  min={0}
                  value={arrivalInput}
                  onChange={(e) => setArrivalInput(Number(e.target.value))}
                  className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Burst</label>
                <input
                  type="number"
                  min={1}
                  value={burstInput}
                  onChange={(e) => setBurstInput(Number(e.target.value))}
                  className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleAddProcess}
                  className="w-full flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-500 text-white py-1.5 px-3 rounded-lg text-sm font-medium transition"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {processes.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between bg-slate-950 border border-slate-800 px-3 py-2 rounded-lg text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="font-semibold">{p.id}</span>
                    <span className="text-slate-400 text-xs">
                      Arrival: {p.arrivalTime}ms | Burst: {p.burstTime}ms
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteProcess(p.id)}
                    className="text-slate-500 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold text-slate-200">
                Live Gantt Chart ({currentTick}ms / {result.totalTime}ms)
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (currentTick >= result.totalTime) setCurrentTick(0);
                    setIsPlaying(!isPlaying);
                  }}
                  className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg text-xs font-semibold"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  onClick={() => setCurrentTick((t) => Math.min(t + 1, result.totalTime))}
                  className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold"
                >
                  <SkipForward className="w-3.5 h-3.5" /> Step
                </button>
                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentTick(0);
                  }}
                  className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 overflow-x-auto">
              <div className="flex h-14 min-w-full rounded-md overflow-hidden border border-slate-800">
                {result.timeline.map((block, idx) => {
                  const visibleEnd = Math.min(block.endTime, currentTick);
                  const visibleDuration = Math.max(0, visibleEnd - block.startTime);
                  if (visibleDuration === 0) return null;
                  const widthPct = (visibleDuration / Math.max(1, result.totalTime)) * 100;
                  return (
                    <div
                      key={idx}
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: block.color,
                      }}
                      className="flex flex-col items-center justify-center text-xs font-bold text-white border-r border-slate-950/40 transition-all duration-300"
                    >
                      <span>{block.processId}</span>
                      <span className="text-[10px] opacity-80">
                        {block.startTime}-{visibleEnd}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-lg">
                <p className="text-xs text-slate-400">Avg Waiting Time</p>
                <p className="text-xl font-bold text-blue-400 mt-1">
                  {result.avgWaitingTime.toFixed(2)} ms
                </p>
              </div>
              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-lg">
                <p className="text-xs text-slate-400">Avg Turnaround Time</p>
                <p className="text-xl font-bold text-emerald-400 mt-1">
                  {result.avgTurnaroundTime.toFixed(2)} ms
                </p>
              </div>
              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-lg">
                <p className="text-xs text-slate-400">CPU Utilization</p>
                <p className="text-xl font-bold text-amber-400 mt-1">
                  {result.cpuUtilization.toFixed(1)}%
                </p>
              </div>
            </div>
          </section>
        </div>

        <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-slate-200">Side-by-Side Algorithm Benchmark</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2">Algorithm</th>
                  <th className="py-2">Avg Waiting Time</th>
                  <th className="py-2">Avg Turnaround Time</th>
                  <th className="py-2">Total Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {comparison.map((item) => (
                  <tr key={item.algorithm} className="hover:bg-slate-800/40">
                    <td className="py-2.5 font-semibold">{item.algorithm}</td>
                    <td className="py-2.5 text-blue-400">{item.avgWaitingTime.toFixed(2)} ms</td>
                    <td className="py-2.5 text-emerald-400">{item.avgTurnaroundTime.toFixed(2)} ms</td>
                    <td className="py-2.5 text-slate-300">{item.totalTime} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}