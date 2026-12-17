import { Suspense } from "react";
import { DocLoader } from "@/components/DocLoader";
import { DocSkeleton } from "@/components/DocSkeleton";

/** Next 16 (Cache Components): URL params are runtime data, so the client loader streams in behind Suspense. */
export default function DocPage() {
  return (
    <Suspense fallback={<DocSkeleton />}>
      <DocLoader />
    </Suspense>
  );
}
