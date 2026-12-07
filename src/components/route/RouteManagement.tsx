import React, { useState, useEffect, useRef } from 'react';
import { CITY_NODES, CITY_EDGES, calculateDijkstraShortestPath } from '../../data/graphNetwork';
import { RouteResult, GraphNode, DijkstraStep } from '../../types';
import {
  Route,
  Navigation,
  MapPin,
  Clock,
  ArrowRight,
  Hospital,
  Compass,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Table,
  SkipForward,
  Info,
} from 'lucide-react';

interface RouteManagementProps {
  initialSourceId?: string;
  initialDestId?: string;
}

export const RouteManagement: React.FC<RouteManagementProps> = ({
  initialSourceId = 'N1',
  initialDestId = 'H1',
}) => {
  const [sourceId, setSourceId] = useState<string>(initialSourceId);
  const [destinationId, setDestinationId] = useState<string>(initialDestId);

  // Computed Dijkstra Result
  const [routeResult, setRouteResult] = useState<RouteResult>(() =>
    calculateDijkstraShortestPath(initialSourceId, initialDestId)
  );

  // Visualization Player State (Controls 1-5 as requested)
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1); // -1 = full completed view
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const playIntervalRef = useRef<any>(null);

  // Re-compute route when endpoints change
  const handleComputeRoute = (src: string, dest: string) => {
    setSourceId(src);
    setDestinationId(dest);
    const result = calculateDijkstraShortestPath(src, dest);
    setRouteResult(result);
    setCurrentStepIndex(-1); // show finished path
    setIsPlaying(false);
  };

  // 1. Select Start Location
  const handleSelectStart = (src: string) => {
    handleComputeRoute(src, destinationId);
  };

  // 2. Select Destination
  const handleSelectDestination = (dest: string) => {
    handleComputeRoute(sourceId, dest);
  };

  // 3. Find Shortest Route
  const handleFindShortestRoute = () => {
    handleComputeRoute(sourceId, destinationId);
  };

  // 4. Start Visualization (Step-by-step playback)
  const handleStartVisualization = () => {
    setCurrentStepIndex(0);
    setIsPlaying(true);
  };

  const handlePauseVisualization = () => {
    setIsPlaying(false);
  };

  const handleStepForward = () => {
    if (currentStepIndex < routeResult.steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setCurrentStepIndex(-1);
      setIsPlaying(false);
    }
  };

  // 5. Reset Graph
  const handleResetGraph = () => {
    setIsPlaying(false);
    if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    setCurrentStepIndex(-1);
    setSourceId('N1');
    setDestinationId('H1');
    const result = calculateDijkstraShortestPath('N1', 'H1');
    setRouteResult(result);
  };

  // Step Auto-play interval
  useEffect(() => {
    if (isPlaying) {
      playIntervalRef.current = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= routeResult.steps.length - 1) {
            setIsPlaying(false);
            return -1; // Finished
          }
          return prev + 1;
        });
      }, 1500);
    } else {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    }

    return () => {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    };
  }, [isPlaying, routeResult.steps.length]);

  // Click on node directly from SVG graph
  const handleNodeClick = (nodeId: string) => {
    if (nodeId === sourceId) return;
    setDestinationId(nodeId);
    handleComputeRoute(sourceId, nodeId);
  };

  // Active step details
  const isStepping = currentStepIndex >= 0 && currentStepIndex < routeResult.steps.length;
  const activeStep: DijkstraStep | null = isStepping
    ? routeResult.steps[currentStepIndex]
    : null;

  // Determine visited vs unvisited sets
  const visitedSet = new Set<string>(
    activeStep ? activeStep.visitedNodes : routeResult.path
  );
  const currentNodeId = activeStep ? activeStep.currentNode : null;

  // Check if edge is traversed in final path
  const isEdgeOnPath = (u: string, v: string) => {
    if (isStepping) return false;
    for (let i = 0; i < routeResult.path.length - 1; i++) {
      const a = routeResult.path[i];
      const b = routeResult.path[i + 1];
      if ((a === u && b === v) || (a === v && b === u)) return true;
    }
    return false;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F2042] tracking-tight flex items-center gap-2">
            <Route className="w-5 h-5 text-sky-600" />
            Interactive Road Network Graph & Dijkstra Solver
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Demonstrates real-time shortest-path vertex relaxation across weighted road network edges
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono text-[11px] bg-sky-100 text-sky-900 px-2.5 py-1 rounded font-bold border border-sky-200">
            Graph: |V| = {CITY_NODES.length} Nodes · |E| = {CITY_EDGES.length} Weighted Edges
          </span>
        </div>
      </div>

      {/* 5 Controls Strip as strictly requested:
          1. Select Start Location
          2. Select Destination
          3. Find Shortest Route
          4. Start Visualization
          5. Reset Graph
      */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* 1. Start Location */}
          <div>
            <label className="block text-slate-700 font-bold mb-1 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shrink-0" />
              1. Start Location (Incident / Ambulance)
            </label>
            <select
              value={sourceId}
              onChange={(e) => handleSelectStart(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-medium focus:bg-white focus:ring-2 focus:ring-sky-500 text-xs"
            >
              {CITY_NODES.map((n) => (
                <option key={n.id} value={n.id}>
                  [{n.shortCode}] {n.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Destination Hospital */}
          <div>
            <label className="block text-slate-700 font-bold mb-1 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block shrink-0" />
              2. Destination Hospital
            </label>
            <select
              value={destinationId}
              onChange={(e) => handleSelectDestination(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-medium focus:bg-white focus:ring-2 focus:ring-sky-500 text-xs"
            >
              {CITY_NODES.map((n) => (
                <option key={n.id} value={n.id}>
                  [{n.shortCode}] {n.name} {n.type === 'hospital' ? '(Trauma Center)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Find Shortest Route Button */}
          <div className="flex items-end">
            <button
              onClick={handleFindShortestRoute}
              className="w-full h-[38px] flex items-center justify-center gap-1.5 px-3 py-2 bg-[#0F2042] hover:bg-blue-900 text-white font-bold rounded shadow-2xs transition-colors"
            >
              <Navigation className="w-3.5 h-3.5 text-sky-400" />
              <span>3. Find Shortest Route</span>
            </button>
          </div>

          {/* 4 & 5. Visualization Controls & Reset */}
          <div className="flex items-end gap-2">
            {/* 4. Start Visualization (Play/Pause/Step) */}
            {isPlaying ? (
              <button
                onClick={handlePauseVisualization}
                className="flex-1 h-[38px] flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded shadow-2xs transition-colors"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                onClick={handleStartVisualization}
                className="flex-1 h-[38px] flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded shadow-2xs transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>4. Start Visualization</span>
              </button>
            )}

            {/* Step Forward button when paused */}
            {isStepping && !isPlaying && (
              <button
                onClick={handleStepForward}
                className="h-[38px] px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-300"
                title="Next Relaxation Step"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            )}

            {/* 5. Reset Graph Button */}
            <button
              onClick={handleResetGraph}
              className="h-[38px] px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded border border-slate-300 transition-colors flex items-center justify-center gap-1"
              title="Reset graph to default state"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>5. Reset</span>
            </button>
          </div>
        </div>

        {/* Step indicator bar when visualization is running */}
        {isStepping && activeStep && (
          <div className="p-3 bg-slate-900 text-white rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sky-400 font-mono">
                Step {activeStep.step} / {routeResult.steps.length}:
              </span>
              <span className="text-slate-200 font-medium">{activeStep.explanation}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0 text-[11px] font-mono text-slate-300">
              <span className="text-emerald-400">Visited: {activeStep.visitedNodes.length}</span>
              <span className="text-slate-400">Unvisited: {activeStep.unvisitedNodes.length}</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Interactive Graph Canvas (Left) + Step trace & details (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): SVG Graph Canvas */}
        <div className="lg:col-span-2 bg-[#0A192F] rounded-xl border border-blue-950 shadow-md p-4 flex flex-col text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 mb-2 border-b border-blue-900/60 text-xs">
            <div className="flex items-center gap-2 text-sky-300">
              <Compass className="w-4 h-4" />
              <span className="font-bold uppercase tracking-wider">
                Road Network Topology
              </span>
            </div>

            {/* Visual Node Legend */}
            <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] text-slate-300">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Visited / In Path
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                Unvisited
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                Current Processing
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3.5 h-1 bg-emerald-400 rounded-full" />
                Optimal Path
              </span>
            </div>
          </div>

          {/* SVG Graph Viewport */}
          <div className="relative w-full aspect-[16/10] min-h-[300px] bg-[#071326] rounded-lg border border-blue-900/40 overflow-hidden flex items-center justify-center select-none">
            <svg viewBox="0 0 960 540" className="w-full h-full">
              <defs>
                <pattern id="roadGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#132a4a" strokeWidth="0.5" />
                </pattern>
                <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              <rect width="100%" height="100%" fill="url(#roadGrid)" />

              {/* Draw Edges */}
              {CITY_EDGES.map((edge, idx) => {
                const nodeA = CITY_NODES.find((n) => n.id === edge.from);
                const nodeB = CITY_NODES.find((n) => n.id === edge.to);
                if (!nodeA || !nodeB) return null;

                const isOnPath = isEdgeOnPath(edge.from, edge.to);
                const midX = (nodeA.x + nodeB.x) / 2;
                const midY = (nodeA.y + nodeB.y) / 2;

                return (
                  <g key={`edge-${idx}`}>
                    <line
                      x1={nodeA.x}
                      y1={nodeA.y}
                      x2={nodeB.x}
                      y2={nodeB.y}
                      stroke={isOnPath ? '#10b981' : '#1e3a5f'}
                      strokeWidth={isOnPath ? 5 : 2}
                      strokeDasharray={isOnPath ? 'none' : '4,3'}
                      strokeLinecap="round"
                      filter={isOnPath ? 'url(#routeGlow)' : undefined}
                    />

                    {/* Distance Badge on Edge */}
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x="-20"
                        y="-10"
                        width="40"
                        height="20"
                        rx="4"
                        fill={isOnPath ? '#064e3b' : '#0f2042'}
                        stroke={isOnPath ? '#34d399' : '#1e3a8a'}
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="3.5"
                        textAnchor="middle"
                        fill={isOnPath ? '#a7f3d0' : '#94a3b8'}
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="bold"
                      >
                        {edge.distanceKm}k
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Draw Nodes */}
              {CITY_NODES.map((node) => {
                const isSource = node.id === sourceId;
                const isDest = node.id === destinationId;
                const isCurrent = node.id === currentNodeId;
                const isVisited = visitedSet.has(node.id);
                const isHospital = node.type === 'hospital';
                const isInFinalPath = routeResult.path.includes(node.id);

                return (
                  <g
                    key={node.id}
                    className="cursor-pointer transition-transform"
                    onClick={() => handleNodeClick(node.id)}
                    onMouseEnter={() => setHoveredNode(node)}
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    {/* Ring for source, destination or current processing node */}
                    {(isSource || isDest || isCurrent) && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="24"
                        fill="none"
                        stroke={
                          isCurrent
                            ? '#fbbf24'
                            : isSource
                            ? '#10b981'
                            : '#ef4444'
                        }
                        strokeWidth="2"
                        className="animate-ping opacity-60"
                      />
                    )}

                    {/* Main Node Circle */}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isHospital ? 18 : 14}
                      fill={
                        isCurrent
                          ? '#b45309'
                          : isSource
                          ? '#059669'
                          : isDest
                          ? '#dc2626'
                          : isVisited || isInFinalPath
                          ? '#0284c7'
                          : '#1e293b'
                      }
                      stroke={
                        isCurrent
                          ? '#fbbf24'
                          : isSource
                          ? '#34d399'
                          : isDest
                          ? '#f87171'
                          : isVisited || isInFinalPath
                          ? '#38bdf8'
                          : '#475569'
                      }
                      strokeWidth={isHospital || isCurrent ? 3 : 2}
                      filter={isVisited ? 'url(#routeGlow)' : undefined}
                    />

                    {/* Node Interior Icon */}
                    {isHospital ? (
                      <text
                        x={node.x}
                        y={node.y + 4}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="12"
                        fontWeight="bold"
                      >
                        +
                      </text>
                    ) : (
                      <circle cx={node.x} cy={node.y} r="3.5" fill="#ffffff" />
                    )}

                    {/* Node Label Card */}
                    <g transform={`translate(${node.x}, ${node.y + (isHospital ? 24 : 20)})`}>
                      <rect
                        x="-36"
                        y="0"
                        width="72"
                        height="18"
                        rx="3"
                        fill="#0b172a"
                        stroke={
                          isCurrent
                            ? '#fbbf24'
                            : isSource
                            ? '#10b981'
                            : isDest
                            ? '#ef4444'
                            : isVisited
                            ? '#38bdf8'
                            : '#334155'
                        }
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="12"
                        textAnchor="middle"
                        fill={
                          isCurrent
                            ? '#fef08a'
                            : isSource
                            ? '#6ee7b7'
                            : isDest
                            ? '#fca5a5'
                            : isVisited
                            ? '#bae6fd'
                            : '#94a3b8'
                        }
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="bold"
                      >
                        {node.shortCode}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>

            {/* Hover Tooltip */}
            {hoveredNode && (
              <div className="absolute bottom-3 left-3 bg-[#0F2042]/95 border border-sky-500/40 p-2.5 rounded-lg text-xs max-w-xs shadow-lg pointer-events-none">
                <div className="flex items-center gap-1.5 font-bold text-sky-300">
                  <MapPin className="w-3.5 h-3.5 text-sky-400" />
                  <span>
                    {hoveredNode.name} [{hoveredNode.shortCode}]
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5">{hoveredNode.description}</p>
                <p className="text-[10px] text-sky-400/80 mt-1 font-mono">
                  Click to select as Destination Hospital
                </p>
              </div>
            )}
          </div>

          <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Click any node to change destination and recompute shortest route.</span>
            <span className="font-mono">Weights = Distance (km)</span>
          </div>
        </div>

        {/* Right Column (1 Col): Shortest Path Summary & Step-by-Step Trace */}
        <div className="space-y-4">
          {/* Summary Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-[#0F2042] uppercase tracking-wider">
                Shortest Route Results
              </span>
              <span className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                Dijkstra Optimal
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 my-3 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 text-[11px]">Total Distance:</span>
                <p className="text-xl font-bold font-mono text-slate-900 mt-0.5">
                  {routeResult.totalDistanceKm} km
                </p>
              </div>
              <div>
                <span className="text-slate-500 text-[11px]">Estimated Transit:</span>
                <p className="text-xl font-bold font-mono text-emerald-700 mt-0.5 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  ~{routeResult.totalTimeMins} min
                </p>
              </div>
            </div>

            {/* Sequence */}
            <div className="space-y-1.5 text-xs">
              <span className="text-slate-500 font-semibold text-[11px]">Route Node Sequence:</span>
              <div className="p-2.5 rounded bg-sky-50 border border-sky-200 space-y-1.5 font-mono text-[11px]">
                {routeResult.path.map((nodeId, idx) => {
                  const node = CITY_NODES.find((n) => n.id === nodeId);
                  const isSource = idx === 0;
                  const isDest = idx === routeResult.path.length - 1;
                  return (
                    <div key={nodeId} className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            isSource
                              ? 'bg-emerald-600 text-white'
                              : isDest
                              ? 'bg-red-600 text-white'
                              : 'bg-sky-600 text-white'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-bold text-slate-800">{node?.name}</span>
                      </div>
                      <span className="text-[10.5px] text-slate-500 font-mono">
                        [{node?.shortCode}]
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Educational Step-by-Step Explanation Box */}
          <div className="bg-[#0F2042] text-white rounded-xl p-4 shadow-xs text-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-sky-300">
                <Table className="w-4 h-4 text-sky-400" />
                <span>Dijkstra Algorithm Trace</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-300">
                O((V + E) log V)
              </span>
            </div>

            <p className="text-[11px] text-slate-300 leading-snug">
              Dijkstra iteratively selects the unvisited node with the smallest tentative distance, marks it visited, and relaxes all outward edges:
            </p>

            <div className="p-2 bg-black/40 rounded font-mono text-[10.5px] text-sky-200 border border-blue-900/60">
              d[v] = min(d[v], d[u] + weight(u, v))
            </div>

            {/* Scrollable Trace */}
            <div className="max-h-48 overflow-y-auto divide-y divide-blue-900/40 border border-blue-900/50 rounded bg-blue-950/40">
              {routeResult.steps.map((st) => (
                <div
                  key={st.step}
                  className={`p-2 text-[10.5px] transition-colors ${
                    activeStep?.step === st.step ? 'bg-sky-950/90 border-l-2 border-amber-400' : ''
                  }`}
                >
                  <div className="flex justify-between font-bold text-sky-200">
                    <span>Step {st.step}: Vertex {st.currentNode}</span>
                    <span className="text-emerald-400 font-mono">
                      Visited ({st.visitedNodes.length})
                    </span>
                  </div>
                  <p className="text-slate-300 text-[10px] mt-0.5">{st.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
