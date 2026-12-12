'use client'

import { RoleGuard } from '@/components/RoleGuard'
import { UserProvider } from '@/contexts/UserContext'

/* Super Admin only. Outside (dashboard) so the current shell does not wrap the new one. */
export default function DesignSystemLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <RoleGuard allowedRoles={['Super Admin']}>{children}</RoleGuard>
    </UserProvider>
  )
}
