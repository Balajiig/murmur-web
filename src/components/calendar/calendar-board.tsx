"use client";

import FullCalendar, {
  type CalendarController,
  type DateClickInfo,
  type DatesSetInfo,
  type EventDropInfo,
  type EventInput,
} from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import listPlugin from "@fullcalendar/react/list";
import classicThemePlugin from "@fullcalendar/react/themes/classic";
import timeGridPlugin from "@fullcalendar/react/timegrid";

import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";
import "@/components/calendar/calendar.css";

import { EventChip } from "@/components/calendar/event-chip";
import type { CalendarItem } from "@/components/calendar/filter";
import { isLocked } from "@/lib/post-status";

const plugins = [
  dayGridPlugin,
  timeGridPlugin,
  listPlugin,
  interactionPlugin,
  classicThemePlugin,
];

export const boardViews = [
  { id: "dayGridMonth", label: "Month" },
  { id: "timeGridWeek", label: "Week" },
  { id: "listMonth", label: "List" },
] as const;

export type BoardView = (typeof boardViews)[number]["id"];

interface CalendarBoardProps {
  controller: CalendarController;
  initialView: BoardView;
  timeZone: string;
  items: CalendarItem[];
  editable: boolean;
  onRangeChange: (from: Date, to: Date) => void;
  onOpen: (postId: string) => void;
  onMove: (item: CalendarItem, to: Date, revert: () => void) => void;
  /** `wholeDay` is true where a day was clicked rather than a time. */
  onPickDate: (date: Date, wholeDay: boolean) => void;
}

const itemOf = (props: Record<string, unknown>) => props.item as CalendarItem;

export default function CalendarBoard({
  controller,
  initialView,
  timeZone,
  items,
  editable,
  onRangeChange,
  onOpen,
  onMove,
  onPickDate,
}: CalendarBoardProps) {
  const events = items.map(
    (item): EventInput => ({
      id: item.variant.id,
      title: item.title,
      start: item.variant.scheduled_at,
      startEditable: editable && !isLocked(item.variant.status),
      extendedProps: { item },
    }),
  );

  return (
    <div className="murmur-calendar">
      <FullCalendar
        controller={controller}
        plugins={plugins}
        headerToolbar={false}
        initialView={initialView}
        timeZone={timeZone}
        firstDay={1}
        // The week shows all 24 hours, so it scrolls inside its own box.
        height={controller.view?.type === "timeGridWeek" ? 680 : "auto"}
        dayMaxEvents={4}
        allDaySlot={false}
        nowIndicator
        scrollTime="07:00"
        // A post is a moment, not an hour. Half-hour slots as tall as a chip keep
        // posts 30 minutes apart under each other, at full width.
        defaultTimedEventDuration="00:30"
        slotMinHeight={28}
        slotEventOverlap={false}
        eventDisplay="block"
        eventDurationEditable={false}
        eventInteractive
        eventTimeFormat={{
          hour: "numeric",
          minute: "2-digit",
          omitZeroMinute: true,
          meridiem: "short",
        }}
        longPressDelay={350}
        events={events}
        eventContent={({ event, timeText, isNarrow, view }) => (
          <EventChip
            item={itemOf(event.extendedProps)}
            time={timeText}
            size={
              view.type === "listMonth"
                ? "roomy"
                : isNarrow
                  ? "narrow"
                  : "normal"
            }
          />
        )}
        datesSet={({ start, end }: DatesSetInfo) => onRangeChange(start, end)}
        eventClick={({ event }) => onOpen(itemOf(event.extendedProps).postId)}
        eventDrop={({ event, revert }: EventDropInfo) => {
          if (event.start) {
            onMove(itemOf(event.extendedProps), event.start, revert);
          }
        }}
        dateClick={({ date, allDay }: DateClickInfo) => {
          if (editable) onPickDate(date, allDay);
        }}
      />
    </div>
  );
}
