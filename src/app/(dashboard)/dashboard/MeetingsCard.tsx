"use client";

import { useEffect, useState } from "react";
import { Calendar, Video, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/state";
import { Panel, PanelHeader, PanelFooter, PanelLink, toneStyles, type Tone } from "@/components/ui/panel";
import { getBookings } from "@/lib/api/bookings.api";
import { cn } from "@/lib/utils";

interface Meeting {
  id: string;
  title: string;
  who: string;
  time: string;
  link?: string;
}

const ROW_TONES: Tone[] = ["info", "purple", "cyan"];

/** The bookings API payload varies by endpoint version; map defensively. */
function toMeeting(b: any, i: number): Meeting {
  const raw = b?.start_time ?? b?.scheduled_at ?? b?.start_at ?? b?.date;
  const d = raw ? new Date(raw) : null;
  return {
    id: String(b?.id ?? i),
    title: b?.event_type?.name ?? b?.event_type_name ?? b?.title ?? "Meeting",
    who: b?.invitee_name ?? b?.name ?? b?.lead?.name ?? b?.customer_name ?? "",
    time: d && !isNaN(d.getTime())
      ? d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
      : "",
    link: b?.meeting_link ?? b?.meet_link ?? b?.location_url ?? undefined,
  };
}

export function MeetingsCard() {
  const [meetings, setMeetings] = useState<Meeting[] | null>(null);

  useEffect(() => {
    let alive = true;
    getBookings({ type: "upcoming", page: 1, per_page: 3 } as any)
      .then((res) => {
        const body = res?.data;
        const rows = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : [];
        if (alive) setMeetings(rows.slice(0, 3).map(toMeeting));
      })
      .catch(() => alive && setMeetings([]));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Panel className="h-full">
      <PanelHeader
        title="Upcoming Meetings"
        subtitle="Your next scheduled calls"
        action={{ label: "View Calendar", href: "/meetings" }}
      />

      {meetings === null ? (
        <div className="flex-1 flex flex-col gap-5" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-10 rounded-lg bg-muted animate-pulse motion-reduce:animate-none" />
          ))}
        </div>
      ) : meetings.length === 0 ? (
        <EmptyState
          size="sm"
          title="No upcoming meetings"
          description="Booked meetings will appear here."
          primaryAction={{ label: "View meetings", href: "/meetings" }}
        />
      ) : (
        <ul className="flex-1 flex flex-col gap-5">
          {meetings.map((m, idx) => {
            const tone = toneStyles[ROW_TONES[idx % ROW_TONES.length]];
            return (
              <li key={m.id} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", tone.soft)}>
                    <CalendarDays className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-body-lg font-bold text-foreground">{m.title}</span>
                    {m.who && <span className="truncate text-caption font-medium text-text-secondary">{m.who}</span>}
                    {m.time && (
                      <span className="mt-0.5 flex items-center gap-1 text-micro font-medium text-text-tertiary">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {m.time}
                      </span>
                    )}
                  </div>
                </div>
                {m.link && (
                  <Button asChild variant="outline" size="xs" className="shrink-0 gap-1.5 font-bold">
                    <a href={m.link} target="_blank" rel="noopener noreferrer">
                      Join <Video className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <PanelFooter className="mt-4">
        <PanelLink href="/meetings">View All Meetings</PanelLink>
      </PanelFooter>
    </Panel>
  );
}
