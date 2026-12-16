import { matches, searchAll } from './search'
import { TRIGGERS } from './workflows'

const item = (key: string, label: string, keywords = '') => ({ key, label, keywords })
const groups = [
  { title: 'Contact', items: [item('new', 'New lead', 'Fires when a lead is added')] },
  { title: 'Appointments', items: [item('meet', 'Appointment status', 'Fires when a meeting is booked')] },
]
const apps = [
  { label: 'Facebook Lead Ads', items: [item('fb', 'Facebook lead form submitted')] },
  { label: 'Email', items: [item('open', 'Email opened', 'Fires the first time a lead opens an email')] },
]
const found = (query: string) => searchAll(groups, apps, query).flatMap((g) => g.items.map((i) => i.key))

describe('picker search', () => {
  it('finds app triggers as well as the listed ones', () => {
    expect(found('facebook')).toEqual(['fb'])
    expect(found('email')).toEqual(['open'])
    expect(found('opened')).toEqual(['open'])
  })

  it('treats lead, contact and customer alike', () => {
    for (const word of ['contact', 'customer']) expect(found(word)).toEqual(found('lead'))
    expect(found('customer')).toContain('new')
  })

  it('treats meeting, appointment, booking and calendar alike', () => {
    for (const word of ['meeting', 'appointment', 'booking', 'calendar']) expect(found(word)).toEqual(['meet'])
  })

  it('does not read "book" inside Facebook as a meeting', () => {
    expect(matches('Facebook', 'calendar')).toBe(false)
  })

  it('shows an item once even when it is also under recent', () => {
    const recent = [{ title: 'Recent triggers', items: [groups[0].items[0]] }, ...groups]
    expect(searchAll(recent, apps, 'new lead').flatMap((g) => g.items)).toHaveLength(1)
  })

  it('gives lead, contact and customer the same real triggers', () => {
    const items = Object.entries(TRIGGERS).map(([key, t]) => ({ key, label: t.label, keywords: t.hint }))
    const real = (query: string) => searchAll([{ title: 'All', items }], [], query).flatMap((g) => g.items.map((i) => i.key))

    expect(real('contact')).toEqual(real('lead'))
    expect(real('customer')).toEqual(real('lead'))
  })
})
