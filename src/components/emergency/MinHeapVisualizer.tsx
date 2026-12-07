import React, { useState } from 'react';
import { EmergencyRequest, PriorityLevel } from '../../types';
import { PRIORITY_CONFIG, PRIORITY_WEIGHTS } from '../../utils/storage';
import {
  Binary,
  Layers,
  ArrowDown,
  Sparkles,
  ArrowRight,
  Flame,
  Zap,
  Info,
} from 'lucide-react';

interface MinHeapVisualizerProps {
  emergencies: EmergencyRequest[];
  onExtractMin: () => void;
  onInsertSample: () => void;
}

export const MinHeapVisualizer: React.FC<MinHeapVisualizerProps> = ({
  emergencies,
  onExtractMin,
  onInsertSample,
}) => {
  const [selectedHeapIndex, setSelectedHeapIndex] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState<boolean>(true);

  // Filter pending / active emergencies for the Min-Heap
  const activeEmergencies = emergencies.filter((e) => e.status === 'Pending');

  // Build a true Min-Heap array ordered by Priority weight:
  // Weight 1 (P1) < Weight 2 (P2) < Weight 3 (P3) < Weight 4 (P4)
  const heapArray = [...activeEmergencies].sort((a, b) => {
    const wA = PRIORITY_WEIGHTS[a.priority];
    const wB = PRIORITY_WEIGHTS[b.priority];
    if (wA !== wB) return wA - wB;
    return a.id.localeCompare(b.id);
  });

  // Calculate coordinates for binary tree nodes up to 7 items (3 levels: root, 2 children, 4 grandchildren)
  // SVG viewport: 700 width, 260 height
  const getCoordinates = (index: number): { x: number; y: number } => {
    switch (index) {
      case 0:
        return { x: 350, y: 40 }; // Root
      case 1:
        return { x: 180, y: 120 }; // Left child
      case 2:
        return { x: 520, y: 120 }; // Right child
      case 3:
        return { x: 100, y: 200 }; // Left-left
      case 4:
        return { x: 260, y: 200 }; // Left-right
      case 5:
        return { x: 440, y: 200 }; // Right-left
      case 6:
        return { x: 600, y: 200 }; // Right-right
      default:
        return { x: 350 + (index - 7) * 45, y: 240 };
    }
  };

  const visibleNodes = heapArray.slice(0, 7);
  const rootNode = heapArray[0];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Top Header & Actions */}
      <div className="bg-[#0F2042] text-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400">
              <Binary className="w-4 h-4" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Priority Queue Visualization (Min-Heap Tree)
            </h3>
          </div>
          <p className="text-[11px] sm:text-xs text-sky-200/90 mt-0.5">
            Binary tree ordering guarantees life-threatening patients (P1) remain at the root for immediate dispatch
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onInsertSample}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-sky-600 hover:bg-sky-500 text-white transition-colors shadow-2xs"
            title="Insert a sample emergency and watch it bubble up into the Min Heap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Insert Emergency</span>
          </button>

          <button
            disabled={heapArray.length === 0}
            onClick={onExtractMin}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white transition-colors shadow-2xs"
            title="Extract root node with highest priority (O(log N))"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Extract Min (Root)</span>
          </button>
        </div>
      </div>

      {/* Educational Banner */}
      <div className="p-3 bg-blue-50/70 border-b border-blue-100 flex items-start gap-2.5 text-xs text-blue-950">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-semibold text-blue-900 leading-snug">
            "A Priority Queue using Min Heap ensures that the most critical emergency is processed before lower-priority emergencies."
          </p>
          <p className="text-[11px] text-blue-800/80 mt-0.5">
            Key Rule: Priority key ordering is <span className="font-mono font-bold text-red-700">P1 (Key: 1)</span> &lt; <span className="font-mono font-bold text-amber-700">P2 (Key: 2)</span> &lt; <span className="font-mono font-bold text-sky-700">P3 (Key: 3)</span> &lt; <span className="font-mono font-bold text-slate-600">P4 (Key: 4)</span>. Parent node priority key is always $\le$ children.
          </p>
        </div>
      </div>

      {/* Main Visualizer Area */}
      <div className="p-4 sm:p-6 space-y-5">
        {heapArray.length === 0 ? (
          <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-300">
            <Binary className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="font-semibold text-xs text-slate-700">Min-Heap is currently empty</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              No pending emergency requests. Click "Insert Emergency" above to add a case into the heap.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Visual Binary Tree Viewport (SVG) */}
            <div className="relative w-full aspect-[21/9] min-h-[220px] max-h-[300px] bg-slate-900 rounded-lg border border-slate-800 p-2 overflow-hidden flex items-center justify-center">
              <svg viewBox="0 0 700 260" className="w-full h-full select-none">
                {/* Connecting Edges */}
                {/* Root to Left Child (0 -> 1) */}
                {visibleNodes.length > 1 && (
                  <line
                    x1="350"
                    y1="45"
                    x2="180"
                    y2="120"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                  />
                )}
                {/* Root to Right Child (0 -> 2) */}
                {visibleNodes.length > 2 && (
                  <line
                    x1="350"
                    y1="45"
                    x2="520"
                    y2="120"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                  />
                )}
                {/* Left Child to Left Grandchild (1 -> 3) */}
                {visibleNodes.length > 3 && (
                  <line
                    x1="180"
                    y1="120"
                    x2="100"
                    y2="200"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                  />
                )}
                {/* Left Child to Right Grandchild (1 -> 4) */}
                {visibleNodes.length > 4 && (
                  <line
                    x1="180"
                    y1="120"
                    x2="260"
                    y2="200"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                  />
                )}
                {/* Right Child to Left Grandchild (2 -> 5) */}
                {visibleNodes.length > 5 && (
                  <line
                    x1="520"
                    y1="120"
                    x2="440"
                    y2="200"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                  />
                )}
                {/* Right Child to Right Grandchild (2 -> 6) */}
                {visibleNodes.length > 6 && (
                  <line
                    x1="520"
                    y1="120"
                    x2="600"
                    y2="200"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                  />
                )}

                {/* Render Nodes */}
                {visibleNodes.map((item, idx) => {
                  const { x, y } = getCoordinates(idx);
                  const isRoot = idx === 0;
                  const isSelected = selectedHeapIndex === idx;
                  const cfg = PRIORITY_CONFIG[item.priority];

                  return (
                    <g
                      key={item.id}
                      transform={`translate(${x}, ${y})`}
                      className="cursor-pointer transition-transform hover:scale-105"
                      onClick={() => setSelectedHeapIndex(idx)}
                    >
                      {/* Pulsing ring for Root node */}
                      {isRoot && (
                        <circle
                          r="28"
                          fill="none"
                          stroke={cfg.colorHex}
                          strokeWidth="2"
                          className="animate-ping opacity-50"
                        />
                      )}

                      {/* Main Node Circle */}
                      <circle
                        r="22"
                        fill="#0b172a"
                        stroke={cfg.colorHex}
                        strokeWidth={isRoot || isSelected ? 3 : 2}
                      />

                      {/* Priority Text Inside Node */}
                      <text
                        y="-4"
                        textAnchor="middle"
                        fill={cfg.colorHex}
                        fontSize="11"
                        fontWeight="bold"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {item.priority}
                      </text>

                      {/* Emergency ID Inside Node */}
                      <text
                        y="9"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="8.5"
                        fontWeight="bold"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {item.id}
                      </text>

                      {/* Heap Index Label Under Node */}
                      <g transform="translate(0, 31)">
                        <rect
                          x="-28"
                          y="-7"
                          width="56"
                          height="14"
                          rx="3"
                          fill="#030712"
                          stroke="#334155"
                          strokeWidth="0.8"
                        />
                        <text
                          y="3"
                          textAnchor="middle"
                          fill="#94a3b8"
                          fontSize="8"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {isRoot ? 'ROOT [0]' : `idx [${idx}]`}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Min-Heap Array Representation Strip */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-sky-600" />
                  Array Representation & Dispatch Order
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  Parent: ⌊(i-1)/2⌋ · Left: 2i+1 · Right: 2i+2
                </span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                {heapArray.map((item, idx) => {
                  const isRoot = idx === 0;
                  const cfg = PRIORITY_CONFIG[item.priority];
                  const isSelected = selectedHeapIndex === idx;

                  return (
                    <button
                      key={item.id}
                      onClick={() => setSelectedHeapIndex(idx)}
                      className={`shrink-0 p-2 rounded-md border text-center transition-all ${
                        isRoot
                          ? 'bg-red-50/90 border-red-300 ring-2 ring-red-400/30'
                          : isSelected
                          ? 'bg-sky-50 border-sky-400 ring-2 ring-sky-400/30'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-[9.5px] font-mono text-slate-400">
                        {isRoot ? 'ROOT [0]' : `[${idx}]`}
                      </div>
                      <div className="flex items-center justify-center gap-1 mt-0.5">
                        <span
                          className={`text-[10px] font-bold px-1 rounded ${
                            item.priority === 'P1'
                              ? 'bg-red-100 text-red-800'
                              : item.priority === 'P2'
                              ? 'bg-amber-100 text-amber-800'
                              : item.priority === 'P3'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.priority}
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-800">
                          {item.id}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 truncate max-w-[85px] mt-0.5">
                        {item.patientName}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Node Details Box */}
            {selectedHeapIndex !== null && heapArray[selectedHeapIndex] && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-800">
                    Index [{selectedHeapIndex}]: {heapArray[selectedHeapIndex].id}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="font-semibold text-slate-700">
                    {heapArray[selectedHeapIndex].patientName} ({heapArray[selectedHeapIndex].age}y)
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-red-700 font-medium">
                    {heapArray[selectedHeapIndex].emergencyType}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-500">
                  Priority Weight: {PRIORITY_WEIGHTS[heapArray[selectedHeapIndex].priority]}
                  {selectedHeapIndex > 0 && (
                    <span> · Parent: [{Math.floor((selectedHeapIndex - 1) / 2)}]</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
