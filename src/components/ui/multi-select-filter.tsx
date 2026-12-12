"use client"

import * as React from "react"
import { ChevronDown, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface MultiSelectFilterProps {
  label: string
  allLabel: string
  options: string[]
  selected: string[]
  onChange: (next: string[]) => void
}

/** Labelled multi-select dropdown used inside filter panels. */
export function MultiSelectFilter({ label, allLabel, options, selected, onChange }: MultiSelectFilterProps) {
  const active = selected.length > 0
  return (
    <div className="space-y-1.5">
      <label className="text-body-md font-medium text-text-secondary">{label}</label>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="subtle"
            className={cn(
 "h-9 w-full justify-between font-normal",
              active && "border-selected bg-selected text-selected-foreground hover:bg-selected hover:text-selected-foreground"
            )}
          >
            <span className="truncate">{active ? `${selected.length} selected` : allLabel}</span>
            <span className="flex shrink-0 items-center gap-1">
              {active && (
                <span
                  role="button"
                  tabIndex={0}
                  aria-label={`Clear ${label}`}
                  className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-white/20"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    onChange([])
                  }}
                >
                  <X className="h-3 w-3" />
                </span>
              )}
              <ChevronDown className="h-4 w-4 opacity-50" />
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="max-h-[250px] w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto">
          {options.map((opt) => (
            <DropdownMenuCheckboxItem
              key={opt}
              checked={selected.includes(opt)}
              onCheckedChange={(checked) => onChange(checked ? [...selected, opt] : selected.filter((s) => s !== opt))}
            >
              {opt}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
