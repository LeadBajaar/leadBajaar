import React from 'react'
import { PaginationBar } from '@/components/ui/pagination-bar'

type Props = Omit<React.ComponentProps<typeof PaginationBar>, 'noun'>

/** Leads-flavoured pagination (shared PaginationBar with the "leads" noun). */
export function PaginationControls(props: Props) {
  return <PaginationBar {...props} noun="leads" />
}
