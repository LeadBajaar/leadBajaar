/** Shape returned by integrationApi.getConnectedIntegrations(). */
export interface ConnectedIntegration {
  type: string
  is_active?: boolean | number | string
}

/** The API reports "active" as true / 1 / "1" depending on the integration. */
export const isIntegrationActive = (i: ConnectedIntegration): boolean =>
  i.is_active === true || i.is_active === 1 || i.is_active === "1"

/** True when any connected integration of one of `types` is active. */
export const hasActiveIntegration = (list: ConnectedIntegration[] | null | undefined, types: string[]): boolean =>
  !!list?.some((i) => types.includes(i.type) && isIntegrationActive(i))
