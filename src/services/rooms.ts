import { apiRequest } from "@/lib/api";

export interface Room {
  id: number;
  roomName: string;
  pax: number;
  hexColor: string;
}

export async function getRooms() {
  return apiRequest<Room[]>("/rooms");
}
