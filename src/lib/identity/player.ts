import { lsGet, lsSet } from "@/lib/storage/scope";

const PID = "aether.mp.playerId";
const RID = "aether.mp.roomId";

/** Live / daily identity for this vault (guest or signed-in). */
export function getMpPlayerId(): string | null {
  return lsGet(PID);
}

export function getMpRoomId(): string | null {
  return lsGet(RID);
}

export function rememberMpIdentity(playerId: string, roomId?: string) {
  if (playerId) lsSet(PID, playerId);
  if (roomId) lsSet(RID, roomId);
}
