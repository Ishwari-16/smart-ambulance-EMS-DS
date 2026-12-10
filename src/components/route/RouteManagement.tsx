import React, { useState } from 'react';
import { CITY_NODES, CITY_EDGES, calculateDijkstraShortestPath } from '../../data/graphNetwork';
import { RouteResult, GraphNode } from '../../types';
import {
  Route,
  Navigation,
  MapPin,
  Clock,
  Compass,
  RotateCcw,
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

  // Underlying shortest-path solver computes optimal route
  const [routeResult, setRouteResult] = useState<RouteResult>(() =>
    calculateDijkstraShortestPath(initialSourceId, initialDestId)
  );

  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);

  const handleComputeRoute = (src: string, dest: string) => {
    setSourceId(src);
    setDestinationId(dest);
    const result = calculateDijkstraShortestPath(src, dest);
    setRouteResult(result);
  };

  const handleSelectStart = (src: string) => {
    handleComputeRoute(src, destinationId);
  };

  const handleSelectDestination = (dest: string) => {
    handleComputeRoute(sourceId, dest);
  };

  const handleFindShortestRoute = () => {
    handleComputeRoute(sourceId, destinationId);
  };

  const handleResetRoute = () => {
    handleComputeRoute('N1', 'H1');
  };

  const handleNodeClick = (nodeId: string) => {
    if (nodeId === sourceId) return;
    handleComputeRoute(sourceId, nodeId);
  };

  const isEdgeOnPath = (u: string, v: string) => {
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
            Hospital Route Planner & City Road Map
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Find the fastest ambulance route between incident locations and trauma hospitals
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[11px] bg-sky-50 text-sky-900 px-2.5 py-1 rounded font-semibold border border-sky-200">
            {CITY_NODES.length} City Locations · {CITY_NODES.filter((n) => n.type === 'hospital').length} Trauma Hospitals
          </span>
        </div>
      </div>

      {/* Route Selection Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Start Location */}
          <div>
            <label className="block text-slate-700 font-bold mb-1 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shrink-0" />
              Pickup / Start Location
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

          {/* Destination Hospital */}
          <div>
            <label className="block text-slate-700 font-bold mb-1 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block shrink-0" />
              Destination Location
            </label>
            <select
              value={destinationId}
              onChange={(e) => handleSelectDestination(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-medium focus:bg-white focus:ring-2 focus:ring-sky-500 text-xs"
            >
              {CITY_NODES.map((n) => (
                <option key={n.id} value={n.id}>
                  [{n.shortCode}] {n.name} {n.type === 'hospital' ? '(Hospital)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Find Fastest Route Button */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleFindShortestRoute}
              className="w-full h-[38px] flex items-center justify-center gap-1.5 px-3 py-2 bg-[#0F2042] hover:bg-blue-900 text-white font-bold rounded shadow-2xs transition-colors"
            >
              <Navigation className="w-3.5 h-3.5 text-sky-400" />
              <span>Find Fastest Route</span>
            </button>
          </div>

          {/* Reset Route Button */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleResetRoute}
              className="w-full h-[38px] px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded border border-slate-300 transition-colors flex items-center justify-center gap-1.5"
              title="Reset to default route"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset Route</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive City Map (Left) + Route Summary & Directions (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Interactive City Map */}
        <div className="lg:col-span-2 bg-[#0A192F] rounded-xl border border-blue-950 shadow-md p-4 flex flex-col text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 mb-2 border-b border-blue-900/60 text-xs">
            <div className="flex items-center gap-2 text-sky-300">
              <Compass className="w-4 h-4" />
              <span className="font-bold uppercase tracking-wider">
                City Emergency Dispatch Map
              </span>
            </div>

            {/* Map Legend */}
            <div className="flex flex-wrap items-center gap-3 text-[10.5px] text-slate-300">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Start
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                Destination
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                Along Route
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3.5 h-1 bg-emerald-400 rounded-full" />
                Best Route
              </span>
            </div>
          </div>

          {/* SVG Road Map Viewport */}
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

              {/* Draw Road Segments */}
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

                    {/* Distance Badge */}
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
                        {edge.distanceKm} km
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Draw City Locations */}
              {CITY_NODES.map((node) => {
                const isSource = node.id === sourceId;
                const isDest = node.id === destinationId;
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
                    {(isSource || isDest) && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="24"
                        fill="none"
                        stroke={isSource ? '#10b981' : '#ef4444'}
                        strokeWidth="2"
                        className="animate-ping opacity-60"
                      />
                    )}

                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isHospital ? 18 : 14}
                      fill={
                        isSource
                          ? '#059669'
                          : isDest
                          ? '#dc2626'
                          : isInFinalPath
                          ? '#0284c7'
                          : '#1e293b'
                      }
                      stroke={
                        isSource
                          ? '#34d399'
                          : isDest
                          ? '#f87171'
                          : isInFinalPath
                          ? '#38bdf8'
                          : '#475569'
                      }
                      strokeWidth={isHospital ? 3 : 2}
                      filter={isInFinalPath ? 'url(#routeGlow)' : undefined}
                    />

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

                    <g transform={`translate(${node.x}, ${node.y + (isHospital ? 24 : 20)})`}>
                      <rect
                        x="-36"
                        y="0"
                        width="72"
                        height="18"
                        rx="3"
                        fill="#0b172a"
                        stroke={
                          isSource
                            ? '#10b981'
                            : isDest
                            ? '#ef4444'
                            : isInFinalPath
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
                          isSource
                            ? '#6ee7b7'
                            : isDest
                            ? '#fca5a5'
                            : isInFinalPath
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
                    {hoveredNode.name} ({hoveredNode.shortCode})
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5">{hoveredNode.description}</p>
                <p className="text-[10px] text-sky-400/80 mt-1">
                  Click to set as destination
                </p>
              </div>
            )}
          </div>

          <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Click any location on the map to set it as your destination.</span>
            <span>Distances shown in km</span>
          </div>
        </div>

        {/* Right Column (1 Col): Route Summary & Turn-by-Turn Road Segments */}
        <div className="space-y-4">
          {/* Summary Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-[#0F2042] uppercase tracking-wider">
                Recommended Route Summary
              </span>
              <span className="text-[10.5px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                Fastest Path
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
                <span className="text-slate-500 text-[11px]">Estimated Travel Time:</span>
                <p className="text-xl font-bold font-mono text-emerald-700 mt-0.5 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  ~{routeResult.totalTimeMins} min
                </p>
              </div>
            </div>

            {/* Route Stops */}
            <div className="space-y-1.5 text-xs">
              <span className="text-slate-500 font-semibold text-[11px]">Route Stops:</span>
              <div className="p-2.5 rounded bg-sky-50 border border-sky-200 space-y-1.5 text-[11px]">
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
                        {isSource ? 'Start' : isDest ? 'Arrive' : node?.shortCode}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Road Segments / Turn-by-Turn Directions */}
          <div className="bg-[#0F2042] text-white rounded-xl p-4 shadow-xs text-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-sky-300">
                <Navigation className="w-4 h-4 text-sky-400" />
                <span>Road Segments & Directions</span>
              </div>
              <span className="text-[10.5px] text-emerald-300 font-semibold">
                {routeResult.edgesTraversed.length} {routeResult.edgesTraversed.length === 1 ? 'leg' : 'legs'}
              </span>
            </div>

            <div className="max-h-56 overflow-y-auto divide-y divide-blue-900/40 border border-blue-900/50 rounded bg-blue-950/40">
              {routeResult.edgesTraversed.length === 0 ? (
                <p className="p-3 text-[11px] text-slate-300">
                  Start and destination are the same location.
                </p>
              ) : (
                routeResult.edgesTraversed.map((edge, idx) => {
                  const fromNode = CITY_NODES.find((n) => n.id === edge.from);
                  const toNode = CITY_NODES.find((n) => n.id === edge.to);
                  return (
                    <div key={`${edge.from}-${edge.to}-${idx}`} className="p-2.5 text-[11px] space-y-0.5">
                      <div className="flex items-center justify-between font-bold text-sky-200">
                        <span>{edge.roadName}</span>
                        <span className="text-emerald-400 font-mono">
                          {edge.distanceKm} km · ~{edge.avgTimeMins}m
                        </span>
                      </div>
                      <p className="text-slate-300 text-[10.5px]">
                        {fromNode?.name || edge.from} → {toNode?.name || edge.to}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
