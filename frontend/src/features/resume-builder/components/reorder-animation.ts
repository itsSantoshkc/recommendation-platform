export function animateReorder(
  elements: Iterable<HTMLElement>,
  reorder: () => void,
) {
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches
  const previousPositions = new Map<
    HTMLElement,
    { left: number; top: number }
  >()

  if (!reduceMotion) {
    for (const element of elements) {
      const { left, top } = element.getBoundingClientRect()
      previousPositions.set(element, { left, top })
    }
  }

  reorder()

  if (reduceMotion) return

  window.requestAnimationFrame(() => {
    for (const [element, previous] of previousPositions) {
      const current = element.getBoundingClientRect()
      const translateX = previous.left - current.left
      const translateY = previous.top - current.top
      if (translateX === 0 && translateY === 0) continue

      element.animate(
        [
          { transform: `translate(${translateX}px, ${translateY}px)` },
          { transform: 'translate(0, 0)' },
        ],
        {
          duration: 220,
          easing: 'ease-out',
        },
      )
    }
  })
}
