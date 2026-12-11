import { PresentationStep } from './types';

export function liveStepReferences(step: PresentationStep, nodeIds: ReadonlySet<string>, edgeIds: ReadonlySet<string>): PresentationStep {
  return { ...step, nodeIds: step.nodeIds.filter((id) => nodeIds.has(id)), edgeIds: step.edgeIds.filter((id) => edgeIds.has(id)) };
}

/** Stable Kahn ordering; cycles are appended in original order. */
export function suggestPresentationOrder(steps: PresentationStep[], edges: Array<{ id: string; source: string; target: string }>): PresentationStep[] {
  const stepForNode = new Map<string, number>();
  steps.forEach((step, index) => step.nodeIds.forEach((id) => { if (!stepForNode.has(id)) stepForNode.set(id, index); }));
  const next = steps.map(() => new Set<number>());
  const incoming = steps.map(() => 0);
  edges.forEach((edge) => {
    const from = stepForNode.get(edge.source); const to = stepForNode.get(edge.target);
    if (from !== undefined && to !== undefined && from !== to && !next[from].has(to)) { next[from].add(to); incoming[to] += 1; }
  });
  const ready = incoming.map((count, index) => count === 0 ? index : -1).filter((index) => index >= 0);
  const order: number[] = [];
  while (ready.length) {
    const index = ready.shift()!; order.push(index);
    for (const target of next[index]) { incoming[target] -= 1; if (!incoming[target]) { const at = ready.findIndex((item) => item > target); ready.splice(at < 0 ? ready.length : at, 0, target); } }
  }
  steps.forEach((_, index) => { if (!order.includes(index)) order.push(index); });
  return order.map((index) => steps[index]);
}
