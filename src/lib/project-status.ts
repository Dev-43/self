import type { SeedProjectStatus } from "@/data/seed";

export interface StatusMeta {
  label: string;
  description: string;
  tone: "gold" | "blue" | "neutral";
}

export const STATUS_META: Record<SeedProjectStatus, StatusMeta> = {
  Live: {
    label: "Live",
    description: "Deployed and publicly reachable online.",
    tone: "gold",
  },
  Shipped: {
    label: "Shipped",
    description: "Completed build used in production or daily workflows.",
    tone: "gold",
  },
  HackathonEntry: {
    label: "Hackathon entry",
    description: "Built and submitted under live hackathon constraints.",
    tone: "blue",
  },
  InProgress: {
    label: "In progress",
    description: "Actively under construction.",
    tone: "blue",
  },
  Prototype: {
    label: "Prototype",
    description: "Working proof-of-concept validating core system mechanics.",
    tone: "neutral",
  },
  Learning: {
    label: "Learning",
    description: "Focused engineering study or research paper implementation.",
    tone: "neutral",
  },
  Paused: {
    label: "Paused",
    description: "Archived build; architectural lessons documented.",
    tone: "neutral",
  },
};
