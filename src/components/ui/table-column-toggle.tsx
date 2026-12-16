"use client"

import * as React from "react"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Settings2 } from "lucide-react"

interface Column {
  id: string
  label: string
}

interface TableColumnToggleProps {
  columns: Column[]
  visibleColumns: string[]
  onColumnToggle: (columnId: string) => void
}

export function TableColumnToggle({
  columns,
  visibleColumns,
  onColumnToggle,
}: TableColumnToggleProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="subtle" className="h-8 gap-1.5 rounded-xl px-3 text-xs font-semibold">
          <Settings2 className="h-3.5 w-3.5 text-text-secondary" />
          Columns
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {columns.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.id}
            className="capitalize"
            checked={visibleColumns.includes(column.id)}
            onCheckedChange={() => onColumnToggle(column.id)}
          >
            {column.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
} 
