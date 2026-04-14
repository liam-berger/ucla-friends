import { ModerationEntry } from '../types/models';
import { supabase } from './supabase';

export async function submitReport(entry: ModerationEntry): Promise<void> {
  if (!supabase) return; // silent no-op offline — local state updated by caller

  await supabase.from('moderation_entries').insert({
    id: entry.id,
    target_type: entry.targetType,
    target_id: entry.targetId,
    target_label: entry.targetLabel,
    rating: entry.rating,
    report_reason: entry.reportReason,
    submitted_by: entry.submittedBy,
    created_at: entry.createdAt,
  });
}
