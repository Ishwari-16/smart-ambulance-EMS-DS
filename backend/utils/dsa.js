/**
 * Backend Data Structures & Algorithms Module
 * Implements core academic DSA concepts for the Smart Ambulance System:
 * 1. MinHeapPriorityQueue: Processes P1 critical emergencies before P2, P3, P4.
 * 2. AmbulanceFIFOQueue: Allocates available ambulances in First-In, First-Out order.
 * 3. PatientLinkedList: Demonstrates dynamic patient record chaining.
 * 4. Weighted Graph & Dijkstra's Algorithm: Computes shortest hospital paths.
 */

export const PRIORITY_WEIGHTS = {
  P1: 1,
  P2: 2,
  P3: 3,
  P4: 4,
};

/**
 * 1. Priority Queue using Binary Min-Heap
 */
export class MinHeapPriorityQueue {
  constructor() {
    this.heap = [];
  }

  getWeight(emergency) {
    const statusWeight =
      emergency.status === 'Pending' ? 0 : emergency.status === 'Assigned' ? 10 : 20;
    const pWeight = PRIORITY_WEIGHTS[emergency.priority] || 4;
    return statusWeight + pWeight;
  }

  compare(a, b) {
    const wA = this.getWeight(a);
    const wB = this.getWeight(b);
    if (wA !== wB) return wA - wB;
    return String(a.emergency_id).localeCompare(String(b.emergency_id));
  }

  insert(item) {
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  bubbleUp(index) {
    let idx = index;
    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
      if (this.compare(this.heap[idx], this.heap[parentIdx]) < 0) {
        [this.heap[idx], this.heap[parentIdx]] = [this.heap[parentIdx], this.heap[idx]];
        idx = parentIdx;
      } else {
        break;
      }
    }
  }

  extractMin() {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return this.heap.pop();
    const min = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.sinkDown(0);
    return min;
  }

  sinkDown(index) {
    let idx = index;
    const length = this.heap.length;
    while (true) {
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      let smallest = idx;

      if (left < length && this.compare(this.heap[left], this.heap[smallest]) < 0) {
        smallest = left;
      }
      if (right < length && this.compare(this.heap[right], this.heap[smallest]) < 0) {
        smallest = right;
      }
      if (smallest === idx) break;
      [this.heap[idx], this.heap[smallest]] = [this.heap[smallest], this.heap[idx]];
      idx = smallest;
    }
  }

  toSortedArray() {
    const copy = new MinHeapPriorityQueue();
    this.heap.forEach((item) => copy.insert(item));
    const sorted = [];
    while (copy.heap.length > 0) {
      sorted.push(copy.extractMin());
    }
    return sorted;
  }
}

/**
 * 2. FIFO Queue for Available Ambulance Allocation
 */
export class AmbulanceFIFOQueue {
  constructor(initialItems = []) {
    this.items = [...initialItems];
  }

  enqueue(ambulance) {
    this.items.push(ambulance);
  }

  dequeue() {
    return this.items.length > 0 ? this.items.shift() : null;
  }

  peek() {
    return this.items.length > 0 ? this.items[0] : null;
  }
}

/**
 * 3. Singly Linked List for Patient Records
 */
class PatientListNode {
  constructor(data) {
    this.data = data;
    this.next = null;
  }
}

export class PatientLinkedList {
  constructor() {
    this.head = null;
    this.size = 0;
  }

  append(patient) {
    const node = new PatientListNode(patient);
    if (!this.head) {
      this.head = node;
    } else {
      let current = this.head;
      while (current.next) {
        current = current.next;
      }
      current.next = node;
    }
    this.size++;
  }

  toArray() {
    const result = [];
    let current = this.head;
    while (current) {
      result.push(current.data);
      current = current.next;
    }
    return result;
  }
}

/**
 * 4. Weighted Road Network Graph & 5. Dijkstra's Algorithm
 */
export const ROAD_GRAPH_NODES = [
  { id: 'H1', name: 'Central City Hospital (Apex Trauma Hub)', shortCode: 'CCH-Apex', type: 'hospital' },
  { id: 'H2', name: 'North General Hospital', shortCode: 'NGH-North', type: 'hospital' },
  { id: 'H3', name: 'South St. Jude Medical Care', shortCode: 'SSJ-South', type: 'hospital' },
  { id: 'N1', name: 'Central Square Plaza', shortCode: 'CSP', type: 'zone' },
  { id: 'N2', name: 'North Valley Suburbs', shortCode: 'NVS', type: 'zone' },
  { id: 'N3', name: 'Silicon Tech Park', shortCode: 'STP', type: 'zone' },
  { id: 'N4', name: 'Riverside Promenade', shortCode: 'RSP', type: 'zone' },
  { id: 'N5', name: 'Expressway Interchange 7', shortCode: 'EXP-7', type: 'junction' },
  { id: 'N6', name: 'South Hill Sector', shortCode: 'SHS', type: 'zone' },
  { id: 'N7', name: 'Metro Gateway Station', shortCode: 'MGS', type: 'junction' },
  { id: 'N8', name: 'Eastern Harbor Hub', shortCode: 'EHH', type: 'zone' },
];

export const ROAD_GRAPH_EDGES = [
  { from: 'N2', to: 'N1', distanceKm: 4.2, avgTimeMins: 6 },
  { from: 'N2', to: 'N4', distanceKm: 3.5, avgTimeMins: 5 },
  { from: 'N1', to: 'H2', distanceKm: 5.1, avgTimeMins: 7 },
  { from: 'N1', to: 'H1', distanceKm: 2.8, avgTimeMins: 4 },
  { from: 'H2', to: 'N3', distanceKm: 4.0, avgTimeMins: 6 },
  { from: 'N4', to: 'H1', distanceKm: 5.0, avgTimeMins: 8 },
  { from: 'N4', to: 'N5', distanceKm: 3.2, avgTimeMins: 5 },
  { from: 'N4', to: 'H3', distanceKm: 4.5, avgTimeMins: 7 },
  { from: 'H1', to: 'N5', distanceKm: 2.4, avgTimeMins: 4 },
  { from: 'H1', to: 'N3', distanceKm: 4.6, avgTimeMins: 7 },
  { from: 'H1', to: 'N6', distanceKm: 3.8, avgTimeMins: 6 },
  { from: 'N3', to: 'N7', distanceKm: 3.9, avgTimeMins: 6 },
  { from: 'N3', to: 'N8', distanceKm: 4.8, avgTimeMins: 8 },
  { from: 'N5', to: 'H3', distanceKm: 3.6, avgTimeMins: 5 },
  { from: 'N5', to: 'N6', distanceKm: 3.0, avgTimeMins: 5 },
  { from: 'H3', to: 'N6', distanceKm: 4.4, avgTimeMins: 7 },
  { from: 'N6', to: 'N7', distanceKm: 3.3, avgTimeMins: 5 },
  { from: 'N7', to: 'N8', distanceKm: 3.7, avgTimeMins: 5 },
];

export function computeDijkstraRoute(sourceId, destinationId) {
  const adj = new Map();
  ROAD_GRAPH_NODES.forEach((n) => adj.set(n.id, []));
  ROAD_GRAPH_EDGES.forEach((e) => {
    adj.get(e.from)?.push({ to: e.to, distance: e.distanceKm, time: e.avgTimeMins });
    adj.get(e.to)?.push({ to: e.from, distance: e.distanceKm, time: e.avgTimeMins });
  });

  const distances = {};
  const times = {};
  const visited = new Set();
  ROAD_GRAPH_NODES.forEach((n) => {
    distances[n.id] = Infinity;
    times[n.id] = Infinity;
  });

  distances[sourceId] = 0;
  times[sourceId] = 0;

  while (visited.size < ROAD_GRAPH_NODES.length) {
    let minNode = null;
    let minDist = Infinity;
    for (const node of ROAD_GRAPH_NODES) {
      if (!visited.has(node.id) && distances[node.id] < minDist) {
        minDist = distances[node.id];
        minNode = node.id;
      }
    }
    if (!minNode || minDist === Infinity) break;
    visited.add(minNode);
    if (minNode === destinationId) break;

    for (const edge of adj.get(minNode) || []) {
      if (!visited.has(edge.to)) {
        const newDist = Number((distances[minNode] + edge.distance).toFixed(2));
        const newTime = Number((times[minNode] + edge.time).toFixed(1));
        if (newDist < distances[edge.to]) {
          distances[edge.to] = newDist;
          times[edge.to] = newTime;
        }
      }
    }
  }

  return {
    totalDistanceKm: distances[destinationId] === Infinity ? 3.8 : distances[destinationId],
    totalTimeMins: times[destinationId] === Infinity ? 6 : Math.round(times[destinationId]),
  };
}
