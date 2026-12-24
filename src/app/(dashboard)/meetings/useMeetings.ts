import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { deleteBooking, getBookings, removeBooking, rescheduleBooking, teamApi, updateBooking } from '@/lib/api'
import { toast } from 'sonner'
import { groupRawBookings, mapBooking, type Meeting, type TeamMember } from './meetings'

export type MeetingsTab = 'upcoming' | 'history' | 'event-types'

export function useMeetings(activeTab: MeetingsTab) {
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  // Raw booking rows from the API, deduped by id. Meetings shown in the UI are
  // derived from these (grouped + mapped) so that pagination overlaps and group
  // events split across page boundaries can never render the same meeting twice.
  const [rawBookings, setRawBookings] = useState<{ upcoming: any[]; history: any[] }>({ upcoming: [], history: [] })
  const [isLoading, setIsLoading] = useState(true)
  const [isFetchingMore, setIsFetchingMore] = useState({ upcoming: false, history: false })
  // Synchronous in-flight guard: IntersectionObserver can fire again before the
  // isFetchingMore state update is committed, which double-fetched the same page.
  const fetchingRef = useRef({ upcoming: false, history: false })
  const lastFetchedRef = useRef<{ upcoming: string | null; history: string | null }>({ upcoming: null, history: null })

  const meetings = useMemo(() => ({
    upcoming: groupRawBookings(rawBookings.upcoming).map((b: any) => mapBooking(b, 'confirmed')),
    history: groupRawBookings(rawBookings.history).map((b: any) => mapBooking(b, 'completed')),
  }), [rawBookings])

  const mergeRawBookings = (prev: any[], incoming: any[]) => {
    const seen = new Set(prev.map((b: any) => b.id))
    return [...prev, ...incoming.filter((b: any) => !seen.has(b.id))]
  }
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [historyMonthFilter, setHistoryMonthFilter] = useState('all')

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 500)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const [pagination, setPagination] = useState({
    upcoming: { page: 1, hasMore: true, total: 0 },
    history: { page: 1, hasMore: true, total: 0 }
  })

  // ─── Team Data ─────────────────────────────────────────────────────────────
  const [team, setTeam] = useState<TeamMember[]>([])

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const members = await teamApi.getMembers()
        if (Array.isArray(members)) {
          setTeam(members)
        }
      } catch (err) {
        console.error('Error fetching team:', err)
      }
    }
    fetchTeam()
  }, [])

  const loadMoreUpcoming = useCallback(async () => {
    if (fetchingRef.current.upcoming || !pagination.upcoming.hasMore) return

    try {
      fetchingRef.current.upcoming = true
      setIsFetchingMore(prev => ({ ...prev, upcoming: true }))
      const nextPage = pagination.upcoming.page + 1
      const response = await getBookings({ 
        type: 'upcoming', 
        page: nextPage, 
        per_page: 15, 
        search: debouncedSearch,
        status: statusFilter !== 'all' ? statusFilter : undefined 
      })
      const body = response.data
      const data = Array.isArray(body) ? body : (Array.isArray(body?.data) ? body.data : [])

      if (data.length > 0) {
        setRawBookings(prev => ({ ...prev, upcoming: mergeRawBookings(prev.upcoming, data) }))
        setPagination(prev => ({ ...prev, upcoming: { page: nextPage, hasMore: data.length >= 15, total: body.total || prev.upcoming.total } }))
      } else {
        setPagination(prev => ({ ...prev, upcoming: { ...prev.upcoming, hasMore: false } }))
      }
    } catch (err) {
      console.error('Error loading more upcoming:', err)
    } finally {
      fetchingRef.current.upcoming = false
      setIsFetchingMore(prev => ({ ...prev, upcoming: false }))
    }
  }, [pagination.upcoming, debouncedSearch, statusFilter])

  const loadMoreHistory = useCallback(async () => {
    if (fetchingRef.current.history || !pagination.history.hasMore) {
      return
    }

    try {
      fetchingRef.current.history = true
      setIsFetchingMore(prev => ({ ...prev, history: true }))
      const nextPage = pagination.history.page + 1
      const response = await getBookings({ 
        type: 'history', 
        page: nextPage, 
        per_page: 15, 
        search: debouncedSearch,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        month: historyMonthFilter !== 'all' ? historyMonthFilter : undefined
      })

      const body = response.data
      const data = Array.isArray(body) ? body : (Array.isArray(body?.data) ? body.data : [])

      if (data.length > 0) {
        setRawBookings(prev => ({ ...prev, history: mergeRawBookings(prev.history, data) }))
        setPagination(prev => ({ ...prev, history: { page: nextPage, hasMore: data.length >= 15, total: body.total || prev.history.total } }))
      } else {
        setPagination(prev => ({ ...prev, history: { ...prev.history, hasMore: false } }))
      }
    } catch (err) {
      console.error('[MeetingsPage] Error loading more history:', err)
    } finally {
      fetchingRef.current.history = false
      setIsFetchingMore(prev => ({ ...prev, history: false }))
    }
  }, [pagination.history, debouncedSearch, statusFilter, historyMonthFilter])


  useEffect(() => {
    // When search query or filters change, clear both cache and raw data so switching tabs fetches fresh results
    lastFetchedRef.current = { upcoming: null, history: null }
    setRawBookings({ upcoming: [], history: [] })
    setPagination({
      upcoming: { page: 1, hasMore: true, total: 0 },
      history: { page: 1, hasMore: true, total: 0 }
    })
  }, [debouncedSearch, statusFilter, historyMonthFilter])

  useEffect(() => {
    if (activeTab === 'event-types') return

    const fetchTabInitialData = async () => {
      const tab = activeTab
      
      const cacheKey = `${debouncedSearch}|${statusFilter}|${tab === 'history' ? historyMonthFilter : ''}`
      // If we already loaded this exact tab and search query, don't refetch initial page
      if (lastFetchedRef.current[tab] !== null && lastFetchedRef.current[tab] === cacheKey) {
        setError(false)
        return
      }

      try {
        setIsLoading(true)
        setError(false)
        const res = await getBookings({ 
          type: tab, 
          page: 1, 
          per_page: 15, 
          search: debouncedSearch,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          month: tab === 'history' && historyMonthFilter !== 'all' ? historyMonthFilter : undefined 
        })
        const body = res.data
        const data = Array.isArray(body) ? body : (Array.isArray(body?.data) ? body.data : [])

        setRawBookings(prev => ({ ...prev, [tab]: data }))
        setPagination(prev => ({
          ...prev,
          [tab]: { page: 1, hasMore: data.length >= 15, total: body?.total || data.length }
        }))
        lastFetchedRef.current[tab] = cacheKey
      } catch (err) {
        console.error(`[MeetingsPage] Error fetching initial ${tab} meetings:`, err)
        setError(true)
      } finally {
        setIsLoading(false)
      }
    }

    fetchTabInitialData()
  }, [activeTab, debouncedSearch, statusFilter, historyMonthFilter, reloadKey])

  // Put the server's copy of a booking into both lists and return the meeting it
  // makes, grouped the same way the list groups it.
  const applyBooking = (fresh: any) => {
    const patch = (rows: any[]) => rows.map(b => b.id === fresh.id ? { ...b, ...fresh } : b)
    setRawBookings(prev => ({ upcoming: patch(prev.upcoming), history: patch(prev.history) }))

    const inHistory = rawBookings.history.some(b => b.id === fresh.id)
    const rows = patch(inHistory ? rawBookings.history : rawBookings.upcoming)
    const row = groupRawBookings(rows).find(b => (b.grouped_bookings ?? [b]).some((g: any) => g.id === fresh.id))
    return mapBooking(row ?? fresh, inHistory ? 'completed' : 'confirmed')
  }

  const handleMeetingUpdate = async (updated: Meeting) => {
    try {
      const response = await updateBooking(updated.id, {
        user_id: updated.assignedTo.id,
        notes: updated.notes,
        outcome: updated.outcome,
      })
      setSelectedMeeting(applyBooking(response.data.booking))
      toast.success('Meeting updated successfully')
    } catch (err) {
      console.error('Failed to update meeting:', err)
      toast.error('Failed to update meeting')
    }
  }

  const handleMeetingMark = async (id: number, status: string) => {
    try {
      const response = await updateBooking(id, { status })
      setSelectedMeeting(applyBooking(response.data.booking))
    } catch (err: any) {
      toast.error(err.message || 'Failed to mark the meeting')
    }
  }

  const handleMeetingDelete = async (id: number) => {
    try {
      // Cancelling marks the booking's status rather than deleting the row, so it
      // stays in the list with its "Cancelled" badge.
      const response = await deleteBooking(id)
      applyBooking(response.data.booking)
      toast.success('Meeting canceled successfully')
    } catch (err) {
      toast.error('Failed to cancel meeting')
    }
  }

  const handleMeetingRemove = async (id: number) => {
    try {
      await removeBooking(id)
      const keep = (rows: any[]) => rows.filter(b => b.id !== id)
      setRawBookings(prev => ({ upcoming: keep(prev.upcoming), history: keep(prev.history) }))
      toast.success('Meeting deleted')
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete meeting')
    }
  }

  const handleMeetingReschedule = async (id: number, date: string, time: string) => {
    try {
      const meeting = [...meetings.upcoming, ...meetings.history].find(m => m.id === id)
      const duration = meeting?.duration_minutes || 30
      const response = await rescheduleBooking(id, { date, time, duration })
      setSelectedMeeting(applyBooking(response.data.booking))
      toast.success('Meeting rescheduled successfully')
      return true
    } catch (err: any) {
      if (err.status !== 422) {
        console.error('Frontend reschedule error:', err)
      }
      toast.error(err.message || 'Failed to reschedule meeting')
      return false
    }
  }

  return {
    meetings, team, pagination, isLoading, error,
    // Fetch the open tab again, and the other one when it is next shown.
    reload: () => {
      lastFetchedRef.current = { upcoming: null, history: null }
      setReloadKey((k) => k + 1)
    },
    selectedMeeting, setSelectedMeeting,
    searchQuery, setSearchQuery, statusFilter, setStatusFilter,
    historyMonthFilter, setHistoryMonthFilter,
    loadMoreUpcoming, loadMoreHistory,
    handleMeetingUpdate, handleMeetingDelete, handleMeetingRemove, handleMeetingReschedule, handleMeetingMark,
  }
}
