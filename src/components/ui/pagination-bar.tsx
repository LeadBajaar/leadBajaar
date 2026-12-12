"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"

interface PaginationBarProps {
  totalItems: number
  currentPage: number
  itemsPerPage: number
  totalPages: number
  setItemsPerPage: (items: number) => void
  setCurrentPage: (page: number | ((prev: number) => number)) => void
  /** Plural noun for the range text, e.g. "leads". */
  noun?: string
  pageSizes?: number[]
}

function PageButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Button
      variant="subtle"
      size="icon"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="h-8 w-8 rounded-full p-0 active:scale-90"
    >
      {children}
    </Button>
  )
}

/** Range text, rows-per-page select and first/prev/next/last buttons. */
export function PaginationBar({
  totalItems,
  currentPage,
  itemsPerPage,
  totalPages,
  setItemsPerPage,
  setCurrentPage,
  noun = "items",
  pageSizes = [10, 25, 50, 100, 200, 250, 500, 1000],
}: PaginationBarProps) {
  const from = totalItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0
  const to = Math.min(currentPage * itemsPerPage, totalItems)
  const last = Math.max(totalPages, 1)

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1 py-2 text-body-lg text-text-secondary sm:flex-nowrap">
      <div className="flex items-center gap-4">
        <span className="hidden sm:inline">
          Showing <strong className="font-semibold text-foreground tabular-nums">{from}</strong>–
          <strong className="font-semibold text-foreground tabular-nums">{to}</strong> of{" "}
          <strong className="font-semibold text-foreground tabular-nums">{totalItems.toLocaleString()}</strong> {noun}
        </span>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline">Rows per page</span>
          <Select
            value={String(itemsPerPage)}
            onValueChange={(v) => {
              setItemsPerPage(Number(v))
              setCurrentPage(1)
            }}
          >
            <SelectTrigger aria-label="Rows per page" className="h-8 w-[78px] gap-1 rounded-xl border-border bg-card px-3 text-xs font-semibold text-foreground shadow-sm">
              <span>{itemsPerPage}</span>
            </SelectTrigger>
            <SelectContent side="top">
              {pageSizes.map((n) => (
                <SelectItem key={n} value={String(n)} className="text-xs">
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="font-medium">
          Page <strong className="font-semibold text-foreground tabular-nums">{currentPage}</strong> of{" "}
          <strong className="font-semibold text-foreground tabular-nums">{last}</strong>
        </span>
        <div className="flex items-center gap-1.5">
          <PageButton label="First page" disabled={currentPage === 1} onClick={() => setCurrentPage(1)}>
            <ChevronsLeft className="h-4 w-4" />
          </PageButton>
          <PageButton label="Previous page" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>
            <ChevronLeft className="h-4 w-4" />
          </PageButton>
          <PageButton label="Next page" disabled={currentPage >= last} onClick={() => setCurrentPage((p) => Math.min(last, p + 1))}>
            <ChevronRight className="h-4 w-4" />
          </PageButton>
          <PageButton label="Last page" disabled={currentPage >= last} onClick={() => setCurrentPage(last)}>
            <ChevronsRight className="h-4 w-4" />
          </PageButton>
        </div>
      </div>
    </div>
  )
}
