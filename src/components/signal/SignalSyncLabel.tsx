"use client";

import { useEffect, useState } from "react";
import type { SeedGithubSnapshot } from "@/data/seed";
import {
  formatSyncedDateLabel,
  resolveSignalSyncNotice,
} from "@/lib/github-freshness";

export function SignalSyncLabel({
  snapshot,
}: {
  snapshot: SeedGithubSnapshot | null;
}) {
  const initialLabel =
    !snapshot ||
    (snapshot.contributions.length === 0 && snapshot.totalYear === 0)
      ? formatSyncedDateLabel(snapshot?.fetchedAt)
      : null;

  const [label, setLabel] = useState<string | null>(initialLabel);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setLabel(resolveSignalSyncNotice(snapshot, Date.now()));
    }, 0);
    return () => window.clearTimeout(id);
  }, [snapshot]);

  if (!label) {
    return null;
  }

  return (
    <p className="font-mono text-xs text-muted tabular-nums">{label}</p>
  );
}
