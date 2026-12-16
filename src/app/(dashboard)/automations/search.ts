/* What the trigger and step pickers find for a typed word. */

/** Words that mean the same here; an item using one is found by any of them. */
const SAME = [['lead', 'contact', 'customer'], ['meeting', 'appointment', 'booking', 'booked', 'calendar']]

export interface Searchable { key: string; label: string; keywords?: string }
export interface SearchGroup<T extends Searchable> { title: string; items: T[] }

export function matches(text: string, query: string): boolean {
  const lower = text.toLowerCase()
  // Whole words only: "Facebook" has "book" in it but is not about meetings.
  const synonyms = SAME.filter((words) => words.some((w) => new RegExp(`\\b${w}s?\\b`).test(lower))).flat()
  return `${lower} ${synonyms.join(' ')}`.includes(query.trim().toLowerCase())
}

/** Every matching item from the list groups and the apps, each shown once. */
export function searchAll<T extends Searchable>(groups: SearchGroup<T>[], apps: { label: string; items: T[] }[], query: string): SearchGroup<T>[] {
  const seen = new Set<string>()
  return [...groups, ...apps.map((a) => ({ title: a.label, items: a.items }))]
    .map(({ title, items }) => ({
      title,
      items: items.filter((i) => {
        const found = !seen.has(i.key) && matches(`${title} ${i.label} ${i.keywords ?? ''}`, query)
        if (found) seen.add(i.key)
        return found
      }),
    }))
    .filter((g) => g.items.length > 0)
}
