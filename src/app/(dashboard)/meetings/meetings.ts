import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'
import { MapPin, Phone, Video } from 'lucide-react'

export interface Lead {
  name: string; email: string; phone: string
  profession: string; company: string; state: string
  requirements: string; avatar: string
}
export interface TeamMember {
  id: number; name: string; email: string; avatar: string; role: string; status: string
}
export type MeetingStatus = 'confirmed' | 'pending' | 'completed' | 'no_show' | 'cancelled' | 'rescheduled'

export interface QuestionnaireItem { question: string; answer: string }

export interface Attendee {
  id: number;
  lead: Lead;
  questionnaire: QuestionnaireItem[];
  status: MeetingStatus;
  /** The server says whether this user may mark how it went. */
  canMarkOutcome?: boolean;
  notes?: string;
  outcome?: string;
}
export interface Meeting {
  id: number; title: string; date: string; time: string; duration: string
  lead: Lead; assignedTo: TeamMember; agent?: { id: number; name: string }
  type: 'video' | 'phone' | 'in-person'
  status: MeetingStatus
  canMarkOutcome?: boolean
  meetingLink?: string; agenda?: string[]
  questionnaire?: QuestionnaireItem[]; source: string
  notes?: string; outcome?: string; followUpDate?: string
  start_time?: string; timezone: string
  event_type_id: number
  duration_minutes: number
  eventType?: { id: number; title: string; color: string; type: string }
  attendees?: Attendee[]
}

export const meetingTypeConfig = {
  video: { icon: Video, label: 'Video call' },
  phone: { icon: Phone, label: 'Phone call' },
  'in-person': { icon: MapPin, label: 'In person' },
}

export const statusConfig: Record<string, { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }> = {
  confirmed: { label: 'Confirmed', tone: 'success' },
  pending: { label: 'Pending', tone: 'warning' },
  completed: { label: 'Completed', tone: 'neutral' },
  no_show: { label: 'No-show', tone: 'warning' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
  declined: { label: 'Cancelled', tone: 'danger' },
  rescheduled: { label: 'Rescheduled', tone: 'neutral' },
}

export const isOutcome = (status: string) => status === 'completed' || status === 'no_show'

export const statusOf = (status?: string) =>
  statusConfig[status?.toLowerCase() ?? ''] ?? { label: status || 'Confirmed', tone: 'neutral' as const }

/** Where the meeting happens, named from its link when there is one. */
export const placeOf = (meeting: Meeting) => {
  const link = (meeting.meetingLink || '').toLowerCase()
  const type = meetingTypeConfig[meeting.type] ?? meetingTypeConfig.video
  if (link.includes('zoom')) return { ...type, label: 'Zoom' }
  if (link.includes('meet.google.com')) return { ...type, label: 'Google Meet' }
  return type
}

/**
 * The real moment a meeting starts. start_time carries the clock time in the
 * meeting's timezone (with a Z on the end), so it cannot be passed to new Date().
 */
export const startsAt = (meeting: Meeting) =>
  fromZonedTime((meeting.start_time || '').slice(0, 19), meeting.timezone || 'UTC')

export const formatDateHeader = (dateStr: string) => {
  try {
    const targetDate = new Date(dateStr)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const target = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate())
    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    const formattedDate = formatInTimeZone(targetDate, 'UTC', 'EEE, d MMM yyyy')
    if (diffDays === 0) return `Today · ${formattedDate}`
    if (diffDays === 1) return `Tomorrow · ${formattedDate}`
    if (diffDays === -1) return `Yesterday · ${formattedDate}`
    return formattedDate
  } catch {
    return dateStr
  }
}

export const groupMeetingsByDate = (meetings: Meeting[], descending = false) => {
  const validMeetings = meetings.filter(m => {
    if (!m.start_time) return false
    const d = new Date(m.start_time)
    return !isNaN(d.getTime())
  })

  const sorted = [...validMeetings].sort((a, b) => {
    const timeA = new Date(a.start_time!).getTime()
    const timeB = new Date(b.start_time!).getTime()
    return descending ? timeB - timeA : timeA - timeB
  })
  const groups = sorted.reduce((g, m) => {
    try {
      const key = formatInTimeZone(new Date(m.start_time!), 'UTC', 'yyyy-MM-dd')
      if (!g[key]) g[key] = []
      g[key].push(m)
    } catch (e) {
      console.error("Invalid date value", m.start_time)
    }
    return g
  }, {} as Record<string, Meeting[]>)

  return Object.entries(groups)
    .sort(([a], [b]) => {
      const timeA = new Date(a).getTime()
      const timeB = new Date(b).getTime()
      return descending ? timeB - timeA : timeA - timeB
    })
    .reduce((o, [k, v]) => { o[k] = v; return o }, {} as Record<string, Meeting[]>)
}

export const groupRawBookings = (rawBookings: any[]) => {
  const grouped = new Map<string, any>()
  const results: any[] = []

  for (const b of rawBookings) {
    if (b.eventType?.type === 'group') {
      const key = `${b.event_type_id}_${b.start_time}`
      if (grouped.has(key)) {
        grouped.get(key).grouped_bookings.push(b)
      } else {
        const parent = { ...b, grouped_bookings: [b] }
        grouped.set(key, parent)
        results.push(parent)
      }
    } else {
      results.push(b)
    }
  }
  return results
}

export const mapBooking = (booking: any, defaultStatus: string): Meeting => {
  const isGrouped = booking.grouped_bookings && booking.grouped_bookings.length > 0;
  // Use the first booking as the representative for generic fields
  const repBooking = isGrouped ? booking.grouped_bookings[0] : booking;

  const getAnswer = (answersToSearch: any, key: string) => {
    if (Array.isArray(answersToSearch)) {
      return answersToSearch.find((a: any) => a.question?.toUpperCase() === key.toUpperCase())?.answer
    }
    if (typeof answersToSearch === 'object' && answersToSearch !== null) {
      const k = key.toLowerCase()
      return answersToSearch[`q-${k}`] || answersToSearch[k] || answersToSearch[key] ||
        Object.entries(answersToSearch).find(([ak]) => ak.toLowerCase().includes(k))?.[1]
    }
    return null
  }

  const name = repBooking.lead?.name || getAnswer(repBooking.answers, 'NAME') || getAnswer(repBooking.answers, 'name') || 'Guest'
  const email = repBooking.lead?.email || getAnswer(repBooking.answers, 'EMAIL') || getAnswer(repBooking.answers, 'email') || ''
  const phone = repBooking.lead?.phone || getAnswer(repBooking.answers, 'phone') || getAnswer(repBooking.answers, 'MOBILE NUMBER') || ''
  const startTime = new Date(repBooking.start_time)

  const parseQuestionnaire = (answersObj: any): QuestionnaireItem[] => {
    if (Array.isArray(answersObj)) {
      return answersObj.map((a: any) => ({ question: a.question, answer: a.answer }))
    }
    if (typeof answersObj === 'object' && answersObj !== null) {
      return Object.entries(answersObj).map(([k, v]) => ({
        question: k.replace(/^q-/, '').replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        answer: String(v)
      }))
    }
    return []
  }

  const attendees: Attendee[] | undefined = isGrouped
    ? booking.grouped_bookings.map((b: any) => ({
      id: b.id,
      lead: {
        name: b.lead?.name || getAnswer(b.answers, 'NAME') || getAnswer(b.answers, 'name') || 'Guest',
        email: b.lead?.email || getAnswer(b.answers, 'EMAIL') || getAnswer(b.answers, 'email') || '',
        phone: b.lead?.phone || getAnswer(b.answers, 'phone') || getAnswer(b.answers, 'MOBILE NUMBER') || '',
        profession: '', company: b.lead?.company || '', state: '', requirements: '', avatar: ''
      },
      questionnaire: parseQuestionnaire(b.answers),
      status: b.status || defaultStatus,
      canMarkOutcome: b.can_mark_outcome,
      notes: b.notes,
      outcome: b.outcome
    }))
    : undefined;

  return {
    id: repBooking.id, // For grouped, this is just the first booking's ID
    title: isGrouped ? `${repBooking.eventType?.title || 'Group Event'}` : `${name}`,
    date: formatInTimeZone(startTime, 'UTC', 'EEE, MMM d, yyyy'),
    time: formatInTimeZone(startTime, 'UTC', 'h:mm a'),
    duration: `${repBooking.eventType?.duration || 30} minutes`,
    type: (repBooking.eventType?.location as Meeting['type']) || 'video',
    status: (repBooking.status || defaultStatus) as Meeting['status'],
    canMarkOutcome: repBooking.can_mark_outcome,
    lead: {
      name, email, phone, profession: '', company: repBooking.lead?.company || '',
      state: '', requirements: '', avatar: '',
    },
    attendees,
    assignedTo: {
      id: repBooking.user_id || 0,
      name: repBooking.user?.name || 'Host',
      email: repBooking.user?.email || '',
      role: 'Host',
      avatar: '',
      status: repBooking.user?.status || 'Active'
    },
    agent: repBooking.user ? {
      id: repBooking.user.id,
      name: repBooking.user.name
    } : undefined,
    meetingLink: repBooking.meeting_link || '',
    notes: repBooking.notes ?? undefined,
    outcome: repBooking.outcome ?? undefined,
    source: repBooking.lead?.source || 'Website',
    questionnaire: parseQuestionnaire(repBooking.answers),
    start_time: repBooking.start_time,
    timezone: repBooking.timezone || 'UTC',
    event_type_id: repBooking.event_type_id,
    duration_minutes: repBooking.eventType?.duration || 30,
    eventType: repBooking.eventType ? {
      id: repBooking.eventType.id,
      title: repBooking.eventType.title,
      color: repBooking.eventType.color,
      type: repBooking.eventType.type
    } : undefined
  }
}
