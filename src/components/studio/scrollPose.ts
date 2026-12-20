export const maxTurn = Math.PI / 12

// Start at the original pose on page load or as the device enters the
// viewport. Ease back to it by the time its centre reaches the top edge.
export function scrollPose(
  centerY: number,
  scrollY: number,
  viewportHeight: number,
) {
  const travel = Math.min(centerY + scrollY, viewportHeight)
  if (centerY <= 0 || centerY >= travel) return { turn: 0, scale: 1 }

  const amount = Math.sin((Math.PI * centerY) / travel) ** 2
  return { turn: amount * maxTurn, scale: 1 + amount * 0.1 }
}
