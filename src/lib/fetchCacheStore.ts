/**
 * Last result of each list, per login, kept in memory for this tab.
 * Kept free of React so the auth module can clear it on logout.
 */
export const fetchStore = new Map<string, unknown>()

export function clearFetchCache() {
  fetchStore.clear()
}
