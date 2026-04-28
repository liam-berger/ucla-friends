import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert } from 'react-native';
import { ReportForm } from '../../components/moderation/ReportForm';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { useApp } from '../../context/AppContext';
import { ModerationTargetType } from '../../types/enums';
import { ModerationEntry } from '../../types/models';
import { submitReport } from '../../services/moderationService';
import { generateId } from '../../utils/id';

export default function ReportScreen() {
  const { targetType, targetId, targetLabel } = useLocalSearchParams<{
    targetType: string;
    targetId: string;
    targetLabel: string;
  }>();
  const { user } = useApp();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(reason: string) {
    if (!user) return;
    setLoading(true);

    const entry: ModerationEntry = {
      id: generateId(),
      targetType: (targetType as ModerationTargetType) ?? ModerationTargetType.Event,
      targetId: targetId ?? '',
      targetLabel: targetLabel ?? '',
      reportReason: reason,
      submittedBy: user.id,
      createdAt: new Date().toISOString(),
    };

    try {
      await submitReport(entry);
      // Navigate back first, then show confirmation.
      // On web, Alert.alert button callbacks can be unreliable.
      router.back();
      Alert.alert('Report submitted', 'Thanks for helping keep the community safe.');
    } catch {
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenWrapper scroll>
      <ReportForm
        targetLabel={targetLabel ?? 'Unknown'}
        onSubmit={handleSubmit}
        loading={loading}
      />
    </ScreenWrapper>
  );
}
