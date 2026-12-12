import type { LucideIcon } from 'lucide-react'
import { UserRole, UserType } from '@/contexts/UserContext'

export type NavItemDef = {
  name: string
  href: string
  icon: LucideIcon
  roles: UserRole[]
  types?: UserType[]
  plans?: string[]
  feature?: string
  exact?: boolean
}

export type NavSection = {
  id: string
  label: string
  /** Start expanded? Defaults to true. */
  defaultOpen?: boolean
  items: NavItemDef[]
}
