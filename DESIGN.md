# LeadBajaar design system (final v1)
Reference images are in /design. If an image and this file differ, this file wins. Sample data and features in the images are illustrative: build only what the product already does.

## Brand
From first lead to closed sale. Marketing, automation and leads for businesses and agencies. Clear, quick, dependable. Plain words, sentence case ("Add lead").

## Colour tokens (CSS variables)
| Token | Light | Dark |
|---|---|---|
| page | #F6F7F9 | #12161C |
| panel | #FFFFFF | #1A1F27 |
| text | #17202A | #E8EBEF |
| muted | #56616E | #A3ADBA |
| border | #DCE0E6 | #2E3642 |
| main button | #D42A2F | #D42A2F |
| main button hover | #B01F28 | #B01F28 |
| selected control (checkbox, toggle, page number, date) | #1C1830 | #A99CFF |
| focus ring, 2px | #5B4BD6 | #A99CFF |
| success text | #17703F | #5CC98B |
| warning text | #8A5A00 | #E5B454 |
| danger text | #9F1239 | #FB7185 |

- On dark selected controls, the mark or number is #1C1830.
- Coral: 50 #FFF1F1, 100 #FFE0E0, 500 #FE4548 (brand), 600 #D42A2F, 700 #B01F28.
- WhatsApp green #17703F: WhatsApp actions only.
- Shell (sidebar and header, both themes): #1C1830, flat. Active menu #2E2948 with coral left marker. Menu text #C9C6D6. Header search #2A2542. Focus ring on shell: #A99CFF.

## Colour use
- One filled main button per view.
- Red/coral only for: main button, active tab, active menu marker, errors and danger.
- Cancel and other text buttons are neutral. Call is neutral outline.
- Selected filter chip: #1C1830 with white text (dark theme: #A99CFF with #1C1830).
- Delete is outlined; solid only in the confirm dialog.
- Row icons and type badges are neutral. Stage colours stay user-chosen, always with a label.

## Type, space, shape
- IBM Plex Sans (+ Devanagari fallback), 400/500/600: 24, 20, 16, 14, 12. Nothing below 12px; 16px inputs on phones.
- Spacing 4, 8, 12, 16, 24, 32. Radius 6 controls, 10 panels.
- Content area has a 24px rounded top-left corner against the shell (desktop only).
- Borders separate; shadows only on overlays. No card inside a card. No gradients or glow.

## Layout
- Sidebar 220px: Home, Conversations, Leads, Calendar, Marketing, Sites & Forms, Automation, Reports, Settings. Admin and Design System only for Super Admin. Keep role and plan gating.
- Page: title, one main action, filters, content. Lists are tables.
- Lead detail: conversation in the centre, details panel on the right, autosave with "Saving", "Saved" and "Could not save" states.
- Phone (380px up): bottom bar Home, Chats, Leads, Calendar, More. Tables become lists; panels become full screens. 44px touch targets.

## Every screen
Loading, empty, error, no-permission and plan-locked states. Visible focus, labelled icon buttons, WCAG AA contrast, reduced motion respected.

## Table rows
No row of coloured icons. Show neutral Reply and Call on hover or focus (always reachable on touch) and a "..." menu for edit, tag and delete. "WhatsApp" is a source, never a stage.

## Where existing features go (no route or feature is removed)
| Menu | Contains |
|---|---|
| Conversations | Live Chat, Evolution Inbox (label the connection; do not merge backends) |
| Leads | Lead list, board, lead detail |
| Calendar | Meetings, event types |
| Marketing | Ads, performance, email marketing, Pixels and CAPI |
| Sites & Forms | LB Forms, Facebook Lead Forms |
| Automation | Chatbot, Evolution Chatbot, WhatsApp Bot, rules |
| Reports | Analytics |
| Settings | Team, integrations, webhooks, plans, developer hub |
| Lower sidebar | Clients (agencies only), Help and tutorials |

Header (64px): client switcher for agencies, search, notifications, profile. Keep AI Copilot where enabled, as a neutral button. Keep subscription and impersonation banners.
Any route not listed: show it to me before moving it.

## Home (proposed: test with real users before building)
Reply desk: urgency-ordered queue on the left; the selected lead, recent messages and reply box on the right. A journey line shows dated steps (source, form, first reply, meeting, quotation), only those the data records. Connection problems appear as a banner on top. Agencies open on clients needing attention.
