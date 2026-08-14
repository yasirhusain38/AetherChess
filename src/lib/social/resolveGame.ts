import { getSharedAnalysis as getShared } from "@/lib/storage/shares";
import { getPublicGame as getPub } from "@/lib/social/publicArchive";

export async function getPublicGame(id: string) {
  return getPub(id);
}

export async function getSharedAnalysis(id: string) {
  return getShared(id);
}
