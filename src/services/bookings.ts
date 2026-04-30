import { apiRequest } from "@/lib/api";

interface Room {
  id: number;
  roomName: string;
  hexColor: string;
  pax?: number;
}

interface BookingListItem {
  id: number;
  agenda: string;
  meetingDate: string;
  startDateTime: string;
  endDateTime: string;
  createdAt: string;
  room: Room;
  paxCount: number;
}

interface Pagination {
  limit: number;
  pageNo: number;
  numberOfPages: number;
  totalItemCount: number;
}

interface BookingsResponse {
  list: BookingListItem[];
  pagination: Pagination;
}

interface BookingsParams {
  roomId?: number;
  fromDate?: string;
  toDate?: string;
  status?: "UPCOMING" | "IN_PROGRESS" | "COMPLETED";
  searchTerm?: string;
  myBookingsOnly?: boolean;
  pageNo?: number;
  limit?: number;
}

export type { BookingListItem, Room, Pagination };

export async function getBookings(params: BookingsParams = {}) {
  const query = new URLSearchParams();
  if (params.roomId) query.set("roomId", String(params.roomId));
  if (params.fromDate) query.set("fromDate", params.fromDate);
  if (params.toDate) query.set("toDate", params.toDate);
  if (params.status) query.set("status", params.status);
  if (params.searchTerm) query.set("searchTerm", params.searchTerm);
  if (params.myBookingsOnly) query.set("myBookingsOnly", "true");
  query.set("pageNo", String(params.pageNo ?? 1));
  query.set("limit", String(params.limit ?? 100));

  const qs = query.toString();
  return apiRequest<BookingsResponse>(`/booked-meeting-rooms?${qs}`);
}
