import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { AppTextInput } from '../../components/ui/AppTextInput';
import { Button } from '../../components/ui/Button';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { useEventsContext } from '../../context/EventsContext';
import { useApp } from '../../context/AppContext';
import { EventCategory } from '../../types/enums';
import { EventItem } from '../../types/models';
import { CATEGORY_COLORS } from '../../components/events/categoryColors';
import Colors from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../../components/useColorScheme';

const CATEGORIES = Object.values(EventCategory);

export default function CreateEventScreen() {
  const router = useRouter();
  const { createEvent } = useEventsContext();
  const { user } = useApp();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [maxSize, setMaxSize] = useState('10');
  const [category, setCategory] = useState<EventCategory | null>(null);
  const [date, setDate] = useState(new Date(Date.now() + 60 * 60 * 1000));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required.';
    if (!location.trim()) e.location = 'Location is required.';
    if (!category) e.category = 'Please pick a category.';
    if (!maxSize || isNaN(Number(maxSize)) || Number(maxSize) < 2) {
      e.maxSize = 'Enter a valid size (min 2).';
    }
    return e;
  }

  async function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    if (!user) { Alert.alert('Not signed in'); return; }

    setLoading(true);
    try {
      const event: EventItem = {
        id: `event-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        title: title.trim(),
        description: description.trim(),
        hostName: user.displayName,
        hostId: user.id,
        category: category!,
        location: location.trim(),
        startsAt: date.toISOString(),
        maxSize: Number(maxSize),
        attendees: [user.id],
        createdAt: new Date().toISOString(),
      };
      await createEvent(event);
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenWrapper scroll>
      <View style={styles.container}>
        <AppTextInput
          label="Title *"
          placeholder="What's the plan?"
          value={title}
          onChangeText={(t) => { setTitle(t); setErrors((p) => ({ ...p, title: '' })); }}
          error={errors.title}
        />

        <AppTextInput
          label="Location *"
          placeholder="Where's it happening?"
          value={location}
          onChangeText={(t) => { setLocation(t); setErrors((p) => ({ ...p, location: '' })); }}
          error={errors.location}
        />

        {/* Date picker */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Date *</Text>
          <Pressable
            onPress={() => setShowDatePicker(true)}
            style={[styles.pickerButton, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <Text style={{ color: colors.text }}>
              {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
          </Pressable>
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              minimumDate={new Date()}
              onChange={(_, d) => { setShowDatePicker(false); if (d) setDate(d); }}
            />
          )}
        </View>

        {/* Time picker */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Time *</Text>
          <Pressable
            onPress={() => setShowTimePicker(true)}
            style={[styles.pickerButton, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <Text style={{ color: colors.text }}>
              {date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
            </Text>
          </Pressable>
          {showTimePicker && (
            <DateTimePicker
              value={date}
              mode="time"
              onChange={(_, d) => { setShowTimePicker(false); if (d) setDate(d); }}
            />
          )}
        </View>

        {/* Category */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Category *</Text>
          {errors.category ? <Text style={styles.error}>{errors.category}</Text> : null}
          <View style={styles.chips}>
            {CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => { setCategory(cat); setErrors((p) => ({ ...p, category: '' })); }}
                style={[
                  styles.chip,
                  { borderColor: CATEGORY_COLORS[cat] },
                  category === cat && { backgroundColor: CATEGORY_COLORS[cat] },
                ]}
              >
                <Text style={[
                  styles.chipLabel,
                  { color: category === cat ? '#fff' : CATEGORY_COLORS[cat] },
                ]}>
                  {cat}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <AppTextInput
          label="Max Attendees *"
          placeholder="10"
          value={maxSize}
          onChangeText={(t) => { setMaxSize(t); setErrors((p) => ({ ...p, maxSize: '' })); }}
          error={errors.maxSize}
          keyboardType="number-pad"
        />

        <AppTextInput
          label="Description"
          placeholder="Tell people what to expect…"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          style={styles.textarea}
        />

        <Button label="Create Event" onPress={handleSubmit} loading={loading} fullWidth />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  field: {
    gap: SPACING.xs,
  },
  label: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  error: {
    fontSize: FONT_SIZE.xs,
    color: '#d32f2f',
  },
  pickerButton: {
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.full,
    paddingVertical: SPACING.xs + 1,
    paddingHorizontal: SPACING.md,
  },
  chipLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  textarea: {
    height: 100,
    textAlignVertical: 'top',
  },
});
