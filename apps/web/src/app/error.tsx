"use client";

import { PageError } from "@/components/ui/Recovery";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <PageError onRetry={retry} />;
}
