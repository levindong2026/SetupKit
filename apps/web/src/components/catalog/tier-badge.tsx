import type { Tier } from "@setupkit/catalog-schema";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Search,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const TIER_CONFIG: Record<
  Tier,
  {
    variant: "verified" | "official" | "discovery" | "dev";
    label: string;
    icon: typeof CheckCircle2;
  }
> = {
  A: { variant: "verified", label: "Verified install", icon: CheckCircle2 },
  B: { variant: "official", label: "Official download", icon: Download },
  C: { variant: "discovery", label: "GitHub release", icon: Search },
  D: { variant: "dev", label: "Dev package", icon: Wrench },
};

export function TierBadge({ tier }: { tier: Tier }) {
  const cfg = TIER_CONFIG[tier];
  const Icon = cfg.icon;
  return (
    <Badge variant={cfg.variant}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {cfg.label}
    </Badge>
  );
}

export function StaleBadge({ label = "Stale" }: { label?: string }) {
  return (
    <Badge variant="warning">
      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </Badge>
  );
}
