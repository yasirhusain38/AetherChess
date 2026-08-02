import { PageLoading } from "@/components/ui/Skeleton";

/** Instant route transition skeleton for any page without its own loading.tsx */
export default function Loading() {
  return <PageLoading variant="default" />;
}
