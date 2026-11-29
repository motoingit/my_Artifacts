import AvlTreePractical from "./dsa/AvlTreePractical.jsx";
import HashingPractical from "./dsa/HashingPractical.jsx";
import SubnettingPractical from "./cn/SubnettingPractical.jsx";
import CalendarPage from "./calendar/CalendarPage.jsx";

export const practicalComponents = {
  avl: AvlTreePractical,
  hashing: HashingPractical,
  subnetting: SubnettingPractical,
  calendar: CalendarPage,
};

export function practicalComponentFor(id) {
  return practicalComponents[id] ?? null;
}
