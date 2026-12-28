export interface NavSection {
  id: string;
  themedLabel: string;
  plainLabel: string;
  inTopNav: boolean;
}

export const PUBLIC_SECTIONS: readonly NavSection[] = [
  {
    id: "hero",
    themedLabel: "Status Window",
    plainLabel: "Overview",
    inTopNav: false,
  },
  {
    id: "projects",
    themedLabel: "The Initiative",
    plainLabel: "Projects",
    inTopNav: true,
  },
  {
    id: "signal",
    themedLabel: "Signal",
    plainLabel: "Activity",
    inTopNav: true,
  },
  {
    id: "hackathons",
    themedLabel: "Bounty Board",
    plainLabel: "Hackathons",
    inTopNav: true,
  },
  {
    id: "timeline",
    themedLabel: "Arcs",
    plainLabel: "Timeline",
    inTopNav: true,
  },
  {
    id: "skills",
    themedLabel: "Status Window",
    plainLabel: "Skills",
    inTopNav: true,
  },
  {
    id: "writeups",
    themedLabel: "How I Think",
    plainLabel: "Write-ups",
    inTopNav: false,
  },
  {
    id: "contact",
    themedLabel: "Send a Message",
    plainLabel: "Contact",
    inTopNav: true,
  },
] as const;
