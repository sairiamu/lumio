export function getPresentationOpacity(
  nodeIds: readonly string[],
  nodeOrder: readonly string[],
  presentationIndex: number,
  backgroundVisibility: number,
): number {
  if (nodeOrder.length === 0 || nodeIds.every((id) => nodeOrder.indexOf(id) >= 0 && nodeOrder.indexOf(id) <= presentationIndex)) return 1;
  return Math.max(0, Math.min(100, backgroundVisibility)) / 100;
}
