# OS CPU Scheduling Visualizer

An interactive operating systems simulator built with **React**, **TypeScript**, and **TailwindCSS** to visualize and compare CPU scheduling algorithms in real time.

**Live Demo:** https://os-scheduling-visualizer-ten.vercel.app

![OS CPU Scheduling Visualizer Preview](./public/preview.png)

## What It Does
- **Interactive Gantt Chart:** Step through process execution millisecond by millisecond using `Play`, `Pause`, `Step`, and `Reset` controls.
- **3 Scheduling Algorithms:**
  - **FCFS (First-Come, First-Served):** Runs processes strictly in arrival order (non-preemptive).
  - **SJF (Shortest Job First):** Picks the arrived process with the shortest burst time to minimize average waiting time (non-preemptive).
  - **Round Robin (RR):** Gives each process a fixed **Time Quantum** in a circular queue (preemptive).
- **Live Benchmark Comparison:** Calculates and compares **Average Waiting Time**, **Average Turnaround Time**, and **CPU Utilization** across all three algorithms side by side.
- **Custom Workload Builder:** Add or delete processes with custom arrival and burst times to test different scheduling scenarios.

## How It Is Structured
```text
src/
├── engine/
│   └── scheduler.ts   # Pure TypeScript simulation logic (FCFS, SJF, RR & metrics)
├── App.tsx            # Interactive Gantt chart UI, playback controls & benchmark table
└── index.css          # TailwindCSS styling