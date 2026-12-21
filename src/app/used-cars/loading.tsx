import { RouteSkeleton } from "@/components/page-loader";

/** Skeleton shaped like the page being opened (picked from the URL), so nothing jumps when it loads. */
export default function Loading() {
  return <RouteSkeleton />;
}
