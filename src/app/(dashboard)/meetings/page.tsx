'use client'

import { useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'
import { CalendarDays, Download, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button, Dropdown, PageBar, Panel, ScreenState, SearchInput, Tabs } from '@/components/ds'
import { RoleGuard } from '@/components/RoleGuard'
import { EventTypesTab } from './components/EventTypesTab'
import { MeetingDetailDialog } from './MeetingDetailDialog'
import { MeetingList } from './MeetingList'
import { NewMeetingDialog } from './NewMeetingDialog'
import { meetingTypeConfig, statusConfig, type Meeting } from './meetings'
import { BookingLinks, NextMeeting } from './SidePanels'
import { useMeetings, type MeetingsTab } from './useMeetings'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  ...['confirmed', 'pending', 'completed', 'no_show', 'cancelled', 'rescheduled'].map((value) => ({ value, label: statusConfig[value].label })),
]

const downloadCsv = (meetings: Meeting[]) => {
  const headers = ['Meeting', 'Attendee', 'Attendee Email', 'Attendee Phone', 'Date', 'Time', 'Type', 'Status', 'Outcome']
  const escape = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`
  const rows = meetings.map(m => [
    m.title, m.lead?.name, m.lead?.email, m.lead?.phone, m.date, m.time,
    meetingTypeConfig[m.type]?.label ?? m.type, statusConfig[m.status]?.label ?? m.status, m.outcome || '',
  ].map(escape).join(','))
  const csvContent = [headers.map(escape).join(','), ...rows].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `past-meetings-${format(new Date(), 'yyyy-MM-dd')}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export default function MeetingsPage() {
  const [activeTab, setActiveTab] = useState<MeetingsTab>('upcoming')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newOpen, setNewOpen] = useState(false)
  const {
    meetings, team, pagination, isLoading, error, reload,
    selectedMeeting, setSelectedMeeting,
    searchQuery, setSearchQuery, statusFilter, setStatusFilter,
    historyMonthFilter, setHistoryMonthFilter,
    loadMoreUpcoming, loadMoreHistory,
    handleMeetingUpdate, handleMeetingDelete, handleMeetingRemove, handleMeetingReschedule, handleMeetingMark,
  } = useMeetings(activeTab)

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab')
    if (tab === 'upcoming' || tab === 'history' || tab === 'event-types') setActiveTab(tab)
  }, [])

  const monthOptions = useMemo(() => {
    const now = new Date()
    return [
      { value: 'all', label: 'All months' },
      ...Array.from({ length: 12 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        return { value: format(d, 'yyyy-MM'), label: format(d, 'MMMM yyyy') }
      }),
    ]
  }, [])

  const openMeeting = (m: Meeting) => {
    setSelectedMeeting(m)
    setDialogOpen(true)
  }

  const isHistory = activeTab === 'history'
  const list = isHistory ? meetings.history : meetings.upcoming
  const paging = isHistory ? pagination.history : pagination.upcoming
  const total = paging.total || list.length
  const totalUpcoming = pagination.upcoming.total || meetings.upcoming.length
  const filtering = !!searchQuery || statusFilter !== 'all' || (isHistory && historyMonthFilter !== 'all')

  const clearFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
    setHistoryMonthFilter('all')
  }

  const body = () => {
    if (error) return <ScreenState bare kind="error" title="Could not load your meetings" onAction={reload} />
    if (isLoading) return <ScreenState bare kind="loading" />
    if (list.length === 0) {
      return (
        <>
          {filtering ? (
            <ScreenState bare kind="empty" title="No meetings match" text="Try a different search or filter." actionLabel="Clear filters" onAction={clearFilters} />
          ) : isHistory ? (
            <ScreenState bare kind="empty" title="No past meetings" text="Meetings move here once their time has passed." actionLabel="See upcoming" onAction={() => setActiveTab('upcoming')} />
          ) : (
            <ScreenState bare kind="empty" title="No upcoming meetings" text="Share a booking link and new bookings will show up here." actionLabel="View booking links" onAction={() => setActiveTab('event-types')} />
          )}
        </>
      )
    }
    return (
      <MeetingList
        key={activeTab}
        meetings={list}
        descending={isHistory}
        team={team}
        hasMore={paging.hasMore}
        onLoadMore={isHistory ? loadMoreHistory : loadMoreUpcoming}
        onSelect={openMeeting}
        onUpdate={isHistory ? undefined : handleMeetingUpdate}
      />
    )
  }

  return (
    <RoleGuard allowedFeatures={['meetings']}>
      {/* On wide screens the page stays put and only the lists scroll. */}
      <div className="custom-scrollbar flex h-full min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-background p-3 sm:p-4 xl:overflow-hidden">
        <PageBar
          icon={CalendarDays}
          title="Meetings"
          // The Booking links tab has its own main button.
          action={activeTab !== 'event-types' && (
            <Button onClick={() => setNewOpen(true)}><Plus aria-hidden="true" />New meeting</Button>
          )}
        >
          <Tabs
            className="border-b-0"
            value={activeTab}
            onChange={setActiveTab}
            tabs={[
              { value: 'upcoming', label: 'Upcoming', count: totalUpcoming },
              { value: 'history', label: 'Past' },
              { value: 'event-types', label: 'Booking links' },
            ]}
          />
        </PageBar>

        {activeTab === 'event-types' ? (
          <EventTypesTab />
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_18rem] xl:grid-rows-[minmax(0,1fr)] 2xl:grid-cols-[minmax(0,1fr)_22rem]">
            <Panel
              aria-label={isHistory ? 'Past meetings' : 'Upcoming meetings'}
              className="h-[calc(100dvh-7rem)] min-w-0 xl:h-auto xl:min-h-0"
            >
              <div className="flex flex-col gap-2 border-b border-border p-3 md:flex-row md:items-center">
                <SearchInput label="Search meetings" placeholder="Name, phone or email" className="md:w-56" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                <span className="whitespace-nowrap text-xs text-text-secondary max-md:order-last md:mr-auto">{!isLoading && !error && total ? `${total} ${total === 1 ? 'booking' : 'bookings'}` : ''}</span>
                <div className="flex flex-wrap gap-2">
                  <div className="w-36"><Dropdown value={statusFilter} onChange={setStatusFilter} placeholder="Status" options={STATUS_OPTIONS} /></div>
                  {isHistory && (
                    <>
                      <div className="w-40"><Dropdown value={historyMonthFilter} onChange={setHistoryMonthFilter} placeholder="Month" options={monthOptions} /></div>
                      <Button variant="outline" onClick={() => downloadCsv(meetings.history)} disabled={meetings.history.length === 0}>
                        <Download aria-hidden="true" />Export
                      </Button>
                    </>
                  )}
                </div>
              </div>
              <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">{body()}</div>
            </Panel>

            <aside className="custom-scrollbar flex flex-col gap-4 xl:min-h-0 xl:overflow-y-auto [&>*]:shrink-0">
              {!isHistory && !filtering && !isLoading && !error && (
                <NextMeeting meetings={meetings.upcoming} onSelect={openMeeting} className="max-xl:hidden" />
              )}
              <BookingLinks onManage={() => setActiveTab('event-types')} />
            </aside>
          </div>
        )}

        <NewMeetingDialog
          open={newOpen}
          onOpenChange={setNewOpen}
          onBooked={(meeting) => {
            setNewOpen(false)
            toast.success(`Meeting booked with ${meeting.attendee_name}`)
            reload()
          }}
        />

        <MeetingDetailDialog
          meeting={selectedMeeting}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onUpdate={handleMeetingUpdate}
          onDelete={handleMeetingDelete}
          onRemove={handleMeetingRemove}
          onReschedule={handleMeetingReschedule}
          onMark={handleMeetingMark}
          team={team}
        />
      </div>
    </RoleGuard>
  )
}
