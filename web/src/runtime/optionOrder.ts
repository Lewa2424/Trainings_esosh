/**
 * Attempt-scoped option order for practice modules.
 * Shuffle once per option set; keep stable for the rest of the attempt (including step-back).
 * Correctness must always use option ids, never display position.
 */

export function shuffleList<T>(
  items: readonly T[],
  random: () => number = Math.random,
): T[] {
  const next = items.slice()
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    const current = next[index]
    next[index] = next[swapIndex]
    next[swapIndex] = current
  }
  return next
}

export function optionSetKey(
  scope: string,
  options: readonly { id: string }[],
): string {
  return `${scope}::${options.map((option) => option.id).join('\0')}`
}

export function applyOptionOrder<T extends { id: string }>(
  options: readonly T[],
  order: readonly string[],
): T[] {
  const byId = new Map(options.map((option) => [option.id, option]))
  const ordered: T[] = []
  for (const id of order) {
    const option = byId.get(id)
    if (option) ordered.push(option)
  }
  for (const option of options) {
    if (!order.includes(option.id)) ordered.push(option)
  }
  return ordered
}

/**
 * Remember a shuffled id order for this attempt.
 * One or zero options stay as-is (nothing meaningful to shuffle).
 */
export function rememberOptionOrder(
  store: Map<string, string[]>,
  scope: string,
  options: readonly { id: string }[],
  random: () => number = Math.random,
): string[] {
  const key = optionSetKey(scope, options)
  const existing = store.get(key)
  if (existing) return existing
  const ids = options.map((option) => option.id)
  const order = ids.length <= 1 ? ids.slice() : shuffleList(ids, random)
  store.set(key, order)
  return order
}

export function orderedOptions<T extends { id: string }>(
  store: Map<string, string[]>,
  scope: string,
  options: readonly T[],
  random: () => number = Math.random,
): T[] {
  if (options.length <= 1) return options.slice()
  const order = rememberOptionOrder(store, scope, options, random)
  return applyOptionOrder(options, order)
}
