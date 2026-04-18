import {
  format,
  formatDistanceToNowStrict,
  isThisWeek,
  isToday,
  isYesterday,
} from "date-fns";

export function formatRelativeTime(ts: number): string {
  const d = new Date(ts);
  if (isToday(d)) return formatDistanceToNowStrict(d, { addSuffix: true });
  if (isYesterday(d)) return `yesterday at ${format(d, "HH:mm")}`;
  if (isThisWeek(d)) return format(d, "EEEE 'at' HH:mm");
  return format(d, "MMM d, yyyy 'at' HH:mm");
}

export function formatChatDay(ts: number): string {
  const d = new Date(ts);
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  if (isThisWeek(d)) return format(d, "EEEE");
  return format(d, "MMM d, yyyy");
}

export function formatMessageTime(ts: number): string {
  return format(new Date(ts), "HH:mm");
}
