import { ModerationEntry } from '../types/models';
import { isSupabaseEnabled } from '../constants/Config';
import { supabase } from './supabase';
import { getItem, setItem } from './storageService';

// Offline reports are queued here and can be re-submitted later
const LOCAL_REPORTS_KEY = 'friends_ucla:local_reports';

export async function submitReport(entry: ModerationEntry): Promise<void> {
  if (!isSupabaseEnabled || !supabase) {
    // Offline / local mode — persist the report locally so it isn't lost
    const existing = await getItem<ModerationEntry[]>(LOCAL_REPORTS_KEY) ?? [];
    await setItem(LOCAL_REPORTS_KEY, [...existing, entry]);
    // The caller (report.tsx) will show "Report submitted" — this is correct
    // because the report IS saved and will sync when the backend is configured.
    return;
  }

  const { error } = await supabase.from('moderation_entries').insert({
    id: entry.id,
    target_type: entry.targetType,
    target_id: entry.targetId,
    target_label: entry.targetLabel,
    report_reason: entry.reportReason,
    submitted_by: entry.submittedBy,
    created_at: entry.createdAt,
  });

  if (error) {
    // Propagate so the UI shows an error rather than a false success
    throw new Error(error.message);
  }
}
