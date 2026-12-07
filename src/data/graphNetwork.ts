import { GraphNode, GraphEdge, RouteResult, DijkstraStep } from '../types';

export const CITY_NODES: GraphNode[] = [
  {
    id: 'H1',
    name: 'Central City Hospital (Apex Trauma Hub)',
    shortCode: 'CCH-Apex',
    type: 'hospital',
    x: 450,
    y: 260,
    description: 'Level 1 Trauma Care Centre & Emergency Dispatch HQ',
    isHub: true,
  },
  {
    id: 'H2',
    name: 'North General Hospital',
    shortCode: 'NGH-North',
    type: 'hospital',
    x: 720,
    y: 120,
    description: 'Secondary Care Facility with Stroke Unit',
    isHub: true,
  },
  {
    id: 'H3',
    name: 'South St. Jude Medical Care',
    shortCode: 'SSJ-South',
    type: 'hospital',
    x: 180,
    y: 430,
    description: 'Cardiology and Critical Intensive Care Wing',
    isHub: true,
  },
  {
    id: 'N1',
    name: 'Central Square Plaza',
    shortCode: 'CSP',
    type: 'zone',
    x: 450,
    y: 130,
    description: 'High-density commercial center and transit junction',
  },
  {
    id: 'N2',
    name: 'North Valley Suburbs',
    shortCode: 'NVS',
    type: 'zone',
    x: 230,
    y: 100,
    description: 'Residential community and public school zone',
  },
  {
    id: 'N3',
    name: 'Silicon Tech Park',
    shortCode: 'STP',
    type: 'zone',
    x: 720,
    y: 290,
    description: 'Corporate technology corridor and innovation hub',
  },
  {
    id: 'N4',
    name: 'Riverside Promenade',
    shortCode: 'RSP',
    type: 'zone',
    x: 160,
    y: 250,
    description: 'Waterfront commercial and recreational strip',
  },
  {
    id: 'N5',
    name: 'Expressway Interchange 7',
    shortCode: 'EXP-7',
    type: 'junction',
    x: 320,
    y: 330,
    description: 'Major highway cloverleaf connecting East-West arterials',
  },
  {
    id: 'N6',
    name: 'South Hill Sector',
    shortCode: 'SHS',
    type: 'zone',
    x: 450,
    y: 440,
    description: 'Hilly residential district with winding access roads',
  },
  {
    id: 'N7',
    name: 'Metro Gateway Station',
    shortCode: 'MGS',
    type: 'junction',
    x: 630,
    y: 430,
    description: 'Intermodal train & bus transit terminal',
  },
  {
    id: 'N8',
    name: 'Eastern Harbor Hub',
    shortCode: 'EHH',
    type: 'zone',
    x: 820,
    y: 410,
    description: 'Logistics park and industrial maritime zone',
  },
];

export const CITY_EDGES: GraphEdge[] = [
  // Connecting N2 (North Valley)
  { from: 'N2', to: 'N1', distanceKm: 4.2, avgTimeMins: 6, roadName: 'North Ring Expressway' },
  { from: 'N2', to: 'N4', distanceKm: 3.5, avgTimeMins: 5, roadName: 'Valley Bypass Rd' },

  // Connecting N1 (Central Square)
  { from: 'N1', to: 'H2', distanceKm: 5.1, avgTimeMins: 7, roadName: 'Grand Avenue North' },
  { from: 'N1', to: 'H1', distanceKm: 2.8, avgTimeMins: 4, roadName: 'Central Boulevard' },

  // Connecting H2 (North General Hospital)
  { from: 'H2', to: 'N3', distanceKm: 4.0, avgTimeMins: 6, roadName: 'Cyber Link Arterial' },

  // Connecting N4 (Riverside)
  { from: 'N4', to: 'H1', distanceKm: 5.0, avgTimeMins: 8, roadName: 'Riverfront Parkway' },
  { from: 'N4', to: 'N5', distanceKm: 3.2, avgTimeMins: 5, roadName: 'West Link Road' },
  { from: 'N4', to: 'H3', distanceKm: 4.5, avgTimeMins: 7, roadName: 'South River Shore Way' },

  // Connecting H1 (Central City Hospital - HUB)
  { from: 'H1', to: 'N5', distanceKm: 2.4, avgTimeMins: 4, roadName: 'Trauma Access Flyover' },
  { from: 'H1', to: 'N3', distanceKm: 4.6, avgTimeMins: 7, roadName: 'East Ring Expressway' },
  { from: 'H1', to: 'N6', distanceKm: 3.8, avgTimeMins: 6, roadName: 'South Central Ave' },

  // Connecting N3 (Silicon Tech Park)
  { from: 'N3', to: 'N7', distanceKm: 3.9, avgTimeMins: 6, roadName: 'Tech Vista Road' },
  { from: 'N3', to: 'N8', distanceKm: 4.8, avgTimeMins: 8, roadName: 'Port Express Link' },

  // Connecting N5 (Interchange 7)
  { from: 'N5', to: 'H3', distanceKm: 3.6, avgTimeMins: 5, roadName: 'St. Jude Access Lane' },
  { from: 'N5', to: 'N6', distanceKm: 3.0, avgTimeMins: 5, roadName: 'Ridgefield Road' },

  // Connecting H3 (South St. Jude Medical)
  { from: 'H3', to: 'N6', distanceKm: 4.4, avgTimeMins: 7, roadName: 'Hospital Crescent Rd' },

  // Connecting N6 (South Hill)
  { from: 'N6', to: 'N7', distanceKm: 3.3, avgTimeMins: 5, roadName: 'Cross-Town Corridor' },

  // Connecting N7 (Metro Gateway)
  { from: 'N7', to: 'N8', distanceKm: 3.7, avgTimeMins: 5, roadName: 'Harbor Commercial Way' },
];

/**
 * Executes Dijkstra's Shortest Path Algorithm on the city road graph.
 * Records step-by-step trace for DSA demonstration and college evaluation.
 */
export function calculateDijkstraShortestPath(
  sourceId: string,
  destinationId: string
): RouteResult {
  const nodes = CITY_NODES;
  const edges = CITY_EDGES;

  const nodeMap = new Map<string, GraphNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  // Build bidirectional adjacency list
  const adj = new Map<string, Array<{ to: string; distance: number; time: number; road: string }>>();
  nodes.forEach((n) => adj.set(n.id, []));

  edges.forEach((e) => {
    adj.get(e.from)?.push({ to: e.to, distance: e.distanceKm, time: e.avgTimeMins, road: e.roadName });
    adj.get(e.to)?.push({ to: e.from, distance: e.distanceKm, time: e.avgTimeMins, road: e.roadName });
  });

  const distances: Record<string, number> = {};
  const times: Record<string, number> = {};
  const predecessors: Record<string, string | null> = {};
  const visited = new Set<string>();
  const steps: DijkstraStep[] = [];

  nodes.forEach((n) => {
    distances[n.id] = Infinity;
    times[n.id] = Infinity;
    predecessors[n.id] = null;
  });

  distances[sourceId] = 0;
  times[sourceId] = 0;

  let stepCounter = 1;

  while (visited.size < nodes.length) {
    // Find unvisited node with minimum distance (Priority Queue behavior in C)
    let minNode: string | null = null;
    let minDist = Infinity;

    for (const node of nodes) {
      if (!visited.has(node.id) && distances[node.id] < minDist) {
        minDist = distances[node.id];
        minNode = node.id;
      }
    }

    if (!minNode || minDist === Infinity) break;

    visited.add(minNode);
    const currNodeInfo = nodeMap.get(minNode);

    // Record step explanation
    const neighbors = adj.get(minNode) || [];
    let relaxationLog = '';

    for (const edge of neighbors) {
      if (!visited.has(edge.to)) {
        const newDist = Number((distances[minNode] + edge.distance).toFixed(2));
        const newTime = Number((times[minNode] + edge.time).toFixed(1));

        if (newDist < distances[edge.to]) {
          const oldDist = distances[edge.to] === Infinity ? '∞' : `${distances[edge.to]}km`;
          distances[edge.to] = newDist;
          times[edge.to] = newTime;
          predecessors[edge.to] = minNode;
          relaxationLog += ` Relaxed ${nodeMap.get(edge.to)?.shortCode} from ${oldDist} to ${newDist}km via ${currNodeInfo?.shortCode}.`;
        }
      }
    }

    steps.push({
      step: stepCounter++,
      currentNode: minNode,
      currentNodeName: currNodeInfo?.name || minNode,
      visitedNodes: Array.from(visited),
      unvisitedNodes: nodes.map((n) => n.id).filter((id) => !visited.has(id)),
      distances: { ...distances },
      predecessors: { ...predecessors },
      explanation: `Selected vertex ${currNodeInfo?.shortCode} (min dist: ${minDist}km).${relaxationLog || ' No shorter paths found to unvisited neighbors.'}`,
    });

    if (minNode === destinationId) {
      break;
    }
  }

  // Reconstruct path
  const path: string[] = [];
  let curr: string | null = destinationId;

  while (curr !== null) {
    path.unshift(curr);
    if (curr === sourceId) break;
    curr = predecessors[curr];
  }

  // Find edges traversed
  const edgesTraversed: GraphEdge[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const u = path[i];
    const v = path[i + 1];
    const match = edges.find(
      (e) => (e.from === u && e.to === v) || (e.from === v && e.to === u)
    );
    if (match) edgesTraversed.push(match);
  }

  const pathNames = path.map((id) => nodeMap.get(id)?.name || id);

  return {
    source: sourceId,
    sourceName: nodeMap.get(sourceId)?.name || sourceId,
    destination: destinationId,
    destinationName: nodeMap.get(destinationId)?.name || destinationId,
    path,
    pathNames,
    edgesTraversed,
    totalDistanceKm: distances[destinationId] === Infinity ? 0 : Number(distances[destinationId].toFixed(2)),
    totalTimeMins: times[destinationId] === Infinity ? 0 : Math.round(times[destinationId]),
    steps,
  };
}
