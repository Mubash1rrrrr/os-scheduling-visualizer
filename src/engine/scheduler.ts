export type Algorithm = 'FCFS' | 'SJF' | 'RR';

export interface ProcessInput {
  id: string;
  arrivalTime: number;
  burstTime: number;
  color: string;
}

export interface GanttBlock {
  processId: string;
  startTime: number;
  endTime: number;
  color: string;
}

export interface ProcessMetric {
  id: string;
  arrivalTime: number;
  burstTime: number;
  completionTime: number;
  turnaroundTime: number;
  waitingTime: number;
}

export interface SimulationResult {
  algorithm: Algorithm;
  timeline: GanttBlock[];
  metrics: ProcessMetric[];
  avgWaitingTime: number;
  avgTurnaroundTime: number;
  cpuUtilization: number;
  totalTime: number;
}

export function runSimulation(
  processes: ProcessInput[],
  algorithm: Algorithm,
  quantum = 2
): SimulationResult {
  if (processes.length === 0) {
    return {
      algorithm,
      timeline: [],
      metrics: [],
      avgWaitingTime: 0,
      avgTurnaroundTime: 0,
      cpuUtilization: 0,
      totalTime: 0,
    };
  }

  const timeline: GanttBlock[] = [];
  const completionMap = new Map<string, number>();
  let currentTime = 0;

  if (algorithm === 'FCFS') {
    const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    for (const p of sorted) {
      if (currentTime < p.arrivalTime) {
        timeline.push({
          processId: 'IDLE',
          startTime: currentTime,
          endTime: p.arrivalTime,
          color: '#334155',
        });
        currentTime = p.arrivalTime;
      }
      timeline.push({
        processId: p.id,
        startTime: currentTime,
        endTime: currentTime + p.burstTime,
        color: p.color,
      });
      currentTime += p.burstTime;
      completionMap.set(p.id, currentTime);
    }
  } else if (algorithm === 'SJF') {
    const remaining = [...processes];
    while (remaining.length > 0) {
      const available = remaining.filter((p) => p.arrivalTime <= currentTime);
      if (available.length === 0) {
        const nextArrival = Math.min(...remaining.map((p) => p.arrivalTime));
        timeline.push({
          processId: 'IDLE',
          startTime: currentTime,
          endTime: nextArrival,
          color: '#334155',
        });
        currentTime = nextArrival;
        continue;
      }
      available.sort((a, b) => a.burstTime - b.burstTime || a.arrivalTime - b.arrivalTime);
      const next = available[0];
      timeline.push({
        processId: next.id,
        startTime: currentTime,
        endTime: currentTime + next.burstTime,
        color: next.color,
      });
      currentTime += next.burstTime;
      completionMap.set(next.id, currentTime);
      const idx = remaining.findIndex((p) => p.id === next.id);
      remaining.splice(idx, 1);
    }
  } else {
    const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const remBurst = new Map<string, number>();
    sorted.forEach((p) => remBurst.set(p.id, p.burstTime));
    const queue: ProcessInput[] = [];
    let i = 0;

    while (queue.length > 0 || i < sorted.length) {
      if (queue.length === 0 && i < sorted.length && currentTime < sorted[i].arrivalTime) {
        timeline.push({
          processId: 'IDLE',
          startTime: currentTime,
          endTime: sorted[i].arrivalTime,
          color: '#334155',
        });
        currentTime = sorted[i].arrivalTime;
      }
      while (i < sorted.length && sorted[i].arrivalTime <= currentTime) {
        queue.push(sorted[i]);
        i++;
      }
      const current = queue.shift()!;
      const rem = remBurst.get(current.id)!;
      const execTime = Math.min(rem, Math.max(1, quantum));
      timeline.push({
        processId: current.id,
        startTime: currentTime,
        endTime: currentTime + execTime,
        color: current.color,
      });
      currentTime += execTime;
      remBurst.set(current.id, rem - execTime);

      while (i < sorted.length && sorted[i].arrivalTime <= currentTime) {
        queue.push(sorted[i]);
        i++;
      }
      if (rem - execTime > 0) {
        queue.push(current);
      } else {
        completionMap.set(current.id, currentTime);
      }
    }
  }

  const metrics: ProcessMetric[] = processes.map((p) => {
    const completionTime = completionMap.get(p.id) ?? 0;
    const turnaroundTime = completionTime - p.arrivalTime;
    const waitingTime = turnaroundTime - p.burstTime;
    return {
      id: p.id,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      completionTime,
      turnaroundTime,
      waitingTime,
    };
  });

  const avgWaitingTime =
    metrics.reduce((acc, m) => acc + m.waitingTime, 0) / metrics.length;
  const avgTurnaroundTime =
    metrics.reduce((acc, m) => acc + m.turnaroundTime, 0) / metrics.length;
  const busyTime = processes.reduce((acc, p) => acc + p.burstTime, 0);
  const cpuUtilization = currentTime > 0 ? (busyTime / currentTime) * 100 : 0;

  return {
    algorithm,
    timeline,
    metrics,
    avgWaitingTime,
    avgTurnaroundTime,
    cpuUtilization,
    totalTime: currentTime,
  };
}