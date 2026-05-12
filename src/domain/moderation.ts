import type { ReportReason } from "../types";

export const REPORT_REASONS: Array<{
  value: ReportReason;
  label: string;
}> = [
  { value: "unsafe", label: "Unsafe behavior" },
  { value: "harassment", label: "Harassment" },
  { value: "misleading", label: "Misleading event" },
  { value: "spam", label: "Spam" },
  { value: "other", label: "Other" }
];

export function isReportReason(value: string): value is ReportReason {
  return REPORT_REASONS.some((reason) => reason.value === value);
}

export function validateReportInput(reason: ReportReason | null): string | null {
  if (!reason) return "Choose a report reason.";
  return null;
}

export function getReportReasonLabel(reason: ReportReason): string {
  return REPORT_REASONS.find((item) => item.value === reason)?.label ?? "Other";
}
