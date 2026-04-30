"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import type { EventInput, DatesSetArg } from "@fullcalendar/core";
import AuthGuard from "@/components/AuthGuard";
import { getBookings, type BookingListItem } from "@/services/bookings";
import { getRooms, type Room } from "@/services/rooms";
import { logout as logoutApi } from "@/services/auth";
import { useAuthStore } from "@/store/auth";
import Button from "@/components/ui/Button";

function bookingToEvent(booking: BookingListItem): EventInput {
  return {
    id: String(booking.id),
    title: booking.agenda,
    start: booking.startDateTime,
    end: booking.endDateTime,
    backgroundColor: `#${booking.room.hexColor}`,
    borderColor: `#${booking.room.hexColor}`,
    extendedProps: {
      roomName: booking.room.roomName,
      paxCount: booking.paxCount,
    },
  };
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  const h = d.getHours();
  const m = d.getMinutes();
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 || 12;
  return m === 0 ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, "0")}${suffix}`;
}

export default function Home() {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const [events, setEvents] = useState<EventInput[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getRooms()
      .then((res) => setRooms(res.data))
      .catch(() => {});
  }, []);

  const fetchBookings = useCallback(async (fromDate: string, toDate: string) => {
    setLoading(true);
    try {
      const res = await getBookings({ fromDate, toDate, limit: 500 });
      setEvents(res.data.list.map(bookingToEvent));
    } catch {
      // silently fail — user will see empty calendar
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDatesSet = useCallback(
    (arg: DatesSetArg) => {
      const from = arg.startStr.slice(0, 10);
      const to = arg.endStr.slice(0, 10);
      fetchBookings(from, to);
    },
    [fetchBookings]
  );

  async function handleLogout() {
    try {
      await logoutApi();
    } catch {
      // Clear local state even if API call fails
    }
    logout();
    router.replace("/login");
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-foreground">
            Meeting Room Bookings
          </h1>
          <Button variant="outline" onClick={handleLogout}>
            Sign Out
          </Button>
        </div>

        <div className="rrms-calendar rounded-lg border border-gray-200 bg-white p-4">
          {loading && (
            <div className="mb-2 text-sm text-gray">Loading bookings...</div>
          )}
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin]}
            initialView="timeGridWeek"
            headerToolbar={{
              left: "timeGridDay,timeGridWeek,dayGridMonth",
              center: "",
              right: "title prev,next",
            }}
            buttonText={{
              today: "Today",
              month: "Month",
              week: "Week",
              day: "Day",
            }}
            titleFormat={{ year: "numeric", month: "long", day: "2-digit" }}
            dayHeaderFormat={{ weekday: "long" }}
            events={events}
            datesSet={handleDatesSet}
            editable={false}
            selectable={false}
            nowIndicator={true}
            slotMinTime="00:00:00"
            slotMaxTime="24:00:00"
            allDaySlot={false}
            height="auto"
            firstDay={1}
            eventDisplay="block"
            slotLabelFormat={{
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            }}
            eventContent={(arg) => {
              const start = arg.event.startStr;
              const end = arg.event.endStr;
              const timeRange = `${formatTime(start)} - ${formatTime(end)}`;
              return (
                <div className="overflow-hidden px-1.5 py-1 text-xs leading-tight">
                  <div className="font-semibold text-gray-800">{arg.event.title}</div>
                  <div className="text-gray-600">{timeRange}</div>
                  <div className="text-gray-600">
                    {arg.event.extendedProps.roomName}
                  </div>
                </div>
              );
            }}
          />
        </div>

        {/* Room Legend */}
        {rooms.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-6">
            {rooms.map((room) => (
              <div key={room.id} className="flex items-center gap-2">
                <span
                  className="inline-block h-4 w-6 rounded-sm"
                  style={{ backgroundColor: `#${room.hexColor}` }}
                />
                <span className="text-sm text-gray-600">{room.roomName}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
