import { CalendarDays, GitFork, Layers, Network } from "lucide-react";

const SUBJECT_ICONS = {
  dsa: GitFork,
  networks: Network,
  utilities: CalendarDays,
};

/** Decorative subject icon resolved from catalog subject ID. */
export default function SubjectIcon({ subjectId, className = "size-4" }) {
  const Icon = SUBJECT_ICONS[subjectId] || Layers;
  return <Icon className={className} aria-hidden="true" strokeWidth={2} />;
}

