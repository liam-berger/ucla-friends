import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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

// Only import DateTimePicker on native — it does not support web.
let DateTimePicker: any = null;
if (Platform.OS !== 'web') {
  DateTimePicker = require('@react-native-community/datetimepicker').default;
}

const isWeb = Platform.OS === 'web';
const CATEGORIES = Object.values(EventCategory);

function toDateInputValue(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toTimeInputValue(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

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
    if (isNaN(size) || size < 2 || size > 500 || !Number.isInteger(size))
      e.maxSize = 'Must be a whole number between 2 and 500.';
    if (date.getTime() <= Date.now()) e.date = 'Event must be in the future.';
    return e;
  }

  function handleMaxSizeChange(text: string) {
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

  function handleWebDateChange(value: string) {
    const d = new Date(value + 'T00:00:00');
    if (!isNaN(d.getTime())) {
      d.setHours(date.getHours(), date.getMinutes());
      setDate(d);
      setErrors((p) => ({ ...p, date: '' }));
    }
  }

  function handleWebTimeChange(value: string) {
    const [h, m] = value.split(':').map(Number);
    if (!isNaN(h) && !isNaN(m)) {
      const updated = new Date(date);
      updated.setHours(h, m, 0, 0);
      setDate(updated);
    }
  }

  function renderWebInput(
    type: 'date' | 'time',
    value: string,
    onChange: (v: string) => void,
    min?: string,
  ) {
    return React.createElement('input', {
      type,
      value,
      min,
      onChange: (e: any) => onChange(e.target.value),
      style: {
        fontSize: 15,
        color: isDark ? '#FFFFFF' : '#1C1C1E',
        backgroundColor: 'transparent',
        border: 'none',
        outline: 'none',
        width: '100%',
        fontFamily: 'System, -apple-system, BlinkMacSystemFont, sans-serif',
        padding: 0,
        margin: 0,
        colorScheme: isDark ? 'dark' : 'light',
      },
    });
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
          {isWeb ? (
            <View style={[styles.pickerButton, { borderColor: errors.date ? '#d32f2f' : colors.border, backgroundColor: colors.inputBackground }]}>
              {renderWebInput('date', toDateInputValue(date), handleWebDateChange, toDateInputValue(new Date()))}
            </View>
          ) : (
            <>
              <Pressable
                onPress={() => { setShowDatePicker(true); setShowTimePicker(false); setErrors((p) => ({ ...p, date: '' })); }}
                style={[styles.pickerButton, { borderColor: errors.date ? '#d32f2f' : colors.border, backgroundColor: colors.inputBackground }]}
              >
                <Text style={{ color: colors.text }}>
                  {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                </Text>
              </Pressable>
              {showDatePicker && DateTimePicker && (
                <View style={[styles.pickerContainer, { backgroundColor: colors.surface }]}>
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    minimumDate={new Date()}
                    textColor={colors.text}
                    onChange={(_: any, d: Date | undefined) => {
                      if (Platform.OS === 'android') setShowDatePicker(false);
                      if (d) {
                        const updated = new Date(d);
                        updated.setHours(date.getHours(), date.getMinutes());
                        setDate(updated);
                        setErrors((p) => ({ ...p, date: '' }));
                      }
                    }}
                  />
                  {Platform.OS === 'ios' && (
                    <Pressable onPress={() => setShowDatePicker(false)} style={[styles.doneButton, { borderTopColor: colors.border }]}>
                      <Text style={[styles.doneText, { color: colors.primary }]}>Done</Text>
                    </Pressable>
                  )}
                </View>
              )}
            </>
          )}
          {errors.date ? <Text style={styles.error}>{errors.date}</Text> : null}
        </View>

        {/* Time */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Time *</Text>
          {isWeb ? (
            <View style={[styles.pickerButton, { borderColor: colors.border, backgroundColor: colors.inputBackground }]}>
              {renderWebInput('time', toTimeInputValue(date), handleWebTimeChange)}
            </View>
          ) : (
            <>
              <Pressable
                onPress={() => { setShowTimePicker(true); setShowDatePicker(false); }}
                style={[styles.pickerButton, { borderColor: colors.border, backgroundColor: colors.inputBackground }]}
              >
                <Text style={{ color: colors.text }}>
                  {date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                </Text>
              </Pressable>
              {showTimePicker && DateTimePicker && (
                <View style={[styles.pickerContainer, { backgroundColor: colors.surface }]}>
                  <DateTimePicker
                    value={date}
                    mode="time"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    textColor={colors.text}
                    onChange={(_: any, d: Date | undefined) => {
                      if (Platform.OS === 'android') setShowTimePicker(false);
                      if (d) {
                        const updated = new Date(date);
                        updated.setHours(d.getHours(), d.getMinutes(), 0, 0);
                        setDate(updated);
                      }
                    }}
                  />
                  {Platform.OS === 'ios' && (
                    <Pressable onPress={() => setShowTimePicker(false)} style={[styles.doneButton, { borderTopColor: colors.border }]}>
                      <Text style={[styles.doneText, { color: colors.primary }]}>Done</Text>
                    </Pressable>
                  )}
                </View>
              )}
            </>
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
    minHeight: 46,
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
