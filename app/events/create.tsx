import React, { useState } from 'react';
import {
  Alert,
  Platform,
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
import { useAppTheme } from '../../hooks/useAppTheme';
import { EventCategory } from '../../types/enums';
import { EventItem } from '../../types/models';
import { CATEGORY_COLORS } from '../../components/events/categoryColors';
import { generateId } from '../../utils/id';
import Colors from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';

const CATEGORIES = Object.values(EventCategory);

export default function CreateEventScreen() {
  const router = useRouter();
  const { createEvent } = useEventsContext();
  const { user } = useApp();
  const { isDark } = useAppTheme();
  const colors = Colors[isDark ? 'dark' : 'light'];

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
    const size = parseInt(maxSize, 10);
    if (isNaN(size) || size < 2 || size > 500) e.maxSize = 'Must be a whole number between 2 and 500.';
    if (date.getTime() <= Date.now()) e.date = 'Event must be scheduled in the future.';
    return e;
  }

  function handleMaxSizeChange(text: string) {
    // Only allow digits
    const digitsOnly = text.replace(/[^0-9]/g, '');
    setMaxSize(digitsOnly);
    setErrors((p) => ({ ...p, maxSize: '' }));
  }

  async function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    if (!user) { Alert.alert('Not signed in'); return; }

    setLoading(true);
    try {
      const event: EventItem = {
        id: generateId(),
        title: title.trim(),
        description: description.trim(),
        hostName: user.displayName,
        hostId: user.id,
        category: category!,
        location: location.trim(),
        startsAt: date.toISOString(),
        maxSize: parseInt(maxSize, 10),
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
          returnKeyType="next"
        />

        <AppTextInput
          label="Location *"
          placeholder="Where's it happening?"
          value={location}
          onChangeText={(t) => { setLocation(t); setErrors((p) => ({ ...p, location: '' })); }}
          error={errors.location}
          returnKeyType="next"
        />

        {/* Date */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Date *</Text>
          <Pressable
            onPress={() => { setShowDatePicker(true); setShowTimePicker(false); setErrors((p) => ({ ...p, date: '' })); }}
            style={[styles.pickerButton, { borderColor: errors.date ? '#d32f2f' : colors.border, backgroundColor: colors.inputBackground }]}
          >
            <Text style={{ color: colors.text }}>
              {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
          </Pressable>
          {errors.date ? <Text style={styles.error}>{errors.date}</Text> : null}
          {showDatePicker && (
            <View style={[styles.pickerContainer, { backgroundColor: colors.surface }]}>
              <DateTimePicker
                value={date}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                minimumDate={new Date()}
                textColor={colors.text}
                onChange={(_, d) => {
                  if (Platform.OS === 'android') setShowDatePicker(false);
                  if (d) {
                    // Preserve the existing time while updating the date
                    const updated = new Date(d);
                    updated.setHours(date.getHours(), date.getMinutes());
                    setDate(updated);
                    setErrors((p) => ({ ...p, date: '' }));
                  }
                }}
              />
              {Platform.OS === 'ios' && (
                <Pressable
                  onPress={() => setShowDatePicker(false)}
                  style={[styles.doneButton, { borderTopColor: colors.border }]}
                >
                  <Text style={[styles.doneText, { color: colors.primary }]}>Done</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>

        {/* Time */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Time *</Text>
          <Pressable
            onPress={() => { setShowTimePicker(true); setShowDatePicker(false); }}
            style={[styles.pickerButton, { borderColor: colors.border, backgroundColor: colors.inputBackground }]}
          >
            <Text style={{ color: colors.text }}>
              {date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
            </Text>
          </Pressable>
          {showTimePicker && (
            <View style={[styles.pickerContainer, { backgroundColor: colors.surface }]}>
              <DateTimePicker
                value={date}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                textColor={colors.text}
                onChange={(_, d) => {
                  if (Platform.OS === 'android') setShowTimePicker(false);
                  if (d) {
                    // Preserve the user-selected date; only update hours/minutes.
                    // On Android, `d` is a new Date whose date portion defaults to
                    // today, so we must merge time into the existing date value.
                    const updated = new Date(date);
                    updated.setHours(d.getHours(), d.getMinutes(), 0, 0);
                    setDate(updated);
                  }
                }}
              />
              {Platform.OS === 'ios' && (
                <Pressable
                  onPress={() => setShowTimePicker(false)}
                  style={[styles.doneButton, { borderTopColor: colors.border }]}
                >
                  <Text style={[styles.doneText, { color: colors.primary }]}>Done</Text>
                </Pressable>
              )}
            </View>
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
                <Text style={[styles.chipLabel, { color: category === cat ? '#fff' : CATEGORY_COLORS[cat] }]}>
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
          onChangeText={handleMaxSizeChange}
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
  pickerContainer: {
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    marginTop: SPACING.xs,
  },
  doneButton: {
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  doneText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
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
