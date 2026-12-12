/**
 * The status to show for a company. The stored `status` is not updated when a
 * subscription runs out, so expiry has to be derived from `expires_at`.
 */
export function companyStatus<S extends string = string>(
  company?: { status?: S | null; expires_at?: string | null } | null
): S | 'Expired' | 'Active' {
  const status = company?.status || 'Active'
  if (status === 'Suspended') return status
  const expiresAt = company?.expires_at ? new Date(company.expires_at).getTime() : NaN
  return expiresAt < Date.now() ? 'Expired' : status
}
