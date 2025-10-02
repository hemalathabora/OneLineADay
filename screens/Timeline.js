import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  TextInput,
  Animated,
  Easing,
  FlatList,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Calendar } from 'react-native-calendars';

export default function Timeline({ isDark }) {
  const [entries, setEntries] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState('');
  const [calendarMarked, setCalendarMarked] = useState({});
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const vibrantColors = {
    light: {
      background: '#f7f7fa',
      card: '#fffbe6',
      text: '#222',
      accent: '#ff9800',
      entryBg: '#fffbe6',
      entryText: '#222',
      calendarDot: '#ff9800',
    },
    dark: {
      background: '#181824',
      card: '#23233a',
      text: '#fff',
      accent: '#00bcd4',
      entryBg: '#23233a',
      entryText: '#fff',
      calendarDot: '#00bcd4',
    },
  };
  const theme = isDark ? vibrantColors.dark : vibrantColors.light;

  // Load entries from AsyncStorage
  const loadEntries = async () => {
    const stored = await AsyncStorage.getItem('entries');
    if (stored) {
      const parsed = JSON.parse(stored);
      setEntries(parsed);
      markCalendar(parsed);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  // Mark calendar dates with entries
  const markCalendar = (entriesArr) => {
    const marks = {};
    entriesArr.forEach((e) => {
      marks[e.date] = { marked: true, dotColor: theme.calendarDot };
    });
    setCalendarMarked(marks);
  };

  // Delete entry
  const deleteEntry = async (id) => {
    const filtered = entries.filter((e) => e.id !== id);
    await AsyncStorage.setItem('entries', JSON.stringify(filtered));
    setEntries(filtered);
    markCalendar(filtered);
    setShowEntryModal(false);
  };

  // Edit entry
  const editEntry = (id, currentText) => {
    setEditId(id);
    setEditText(currentText);
    setModalVisible(true);
  };

  // Save edited entry
  const saveEdit = async () => {
    if (!editText) return;
    const updated = entries.map((e) =>
      e.id === editId ? { ...e, text: editText } : e
    );
    await AsyncStorage.setItem('entries', JSON.stringify(updated));
    setEntries(updated);
    markCalendar(updated);
    setModalVisible(false);
    setEditId(null);
    setEditText('');
    setShowEntryModal(false);
  };

  // Clear all entries
  const clearAllEntries = async () => {
    await AsyncStorage.removeItem('entries');
    setEntries([]);
    setCalendarMarked({});
    setShowEntryModal(false);
  };

  // Handle calendar day press
  const onDayPress = (day) => {
    setSelectedDate(day.dateString);
    const entry = entries.find((e) => e.date === day.dateString);
    if (entry) {
      setEditId(entry.id);
      setEditText(entry.text);
      setShowEntryModal(true);
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 120,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 120,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      setShowEntryModal(false);
    }
  };

  // Get today's entry
  const todayString = new Date().toLocaleDateString();
  const todaysEntry = entries.find((e) => e.date === todayString);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Pressable
        style={[styles.button, { backgroundColor: theme.accent }]}
        onPress={clearAllEntries}
      >
        <Text style={styles.buttonText}>Clear All</Text>
      </Pressable>

      <Calendar
        style={{
          marginVertical: 20,
          borderRadius: 16,
          backgroundColor: isDark ? '#23233a' : '#fffbe6', // dark for dark mode, light for light mode
          elevation: 3,
        }}
        theme={{
          backgroundColor: isDark ? '#23233a' : '#fffbe6',
          calendarBackground: isDark ? '#23233a' : '#fffbe6',
          textSectionTitleColor: isDark ? '#00bcd4' : '#ff9800',
          selectedDayBackgroundColor: isDark ? '#00bcd4' : '#ff9800',
          selectedDayTextColor: isDark ? '#fff' : '#222',
          todayTextColor: isDark ? '#00bcd4' : '#ff9800',
          dayTextColor: isDark ? '#fff' : '#222',
          textDisabledColor: isDark ? '#555' : '#ccc',
          dotColor: isDark ? '#00bcd4' : '#ff9800',
          arrowColor: isDark ? '#00bcd4' : '#ff9800',
          monthTextColor: isDark ? '#00bcd4' : '#ff9800',
          indicatorColor: isDark ? '#00bcd4' : '#ff9800',
          textDayFontFamily: 'System',
          textMonthFontFamily: 'System',
          textDayHeaderFontFamily: 'System',
          textDayFontWeight: 'bold',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: 'bold',
          textDayFontSize: 16,
          textMonthFontSize: 18,
          textDayHeaderFontSize: 14,
        }}
        markedDates={{
          ...calendarMarked,
          ...(selectedDate
            ? {
                [selectedDate]: {
                  ...(calendarMarked[selectedDate] || {}),
                  selected: true,
                  selectedColor: theme.accent,
                },
              }
            : {}),
        }}
        onDayPress={onDayPress}
      />

      <Animated.Text
        style={{
          fontSize: 38,
          alignSelf: 'center',
          marginBottom: 10,
          transform: [{ scale: scaleAnim }],
        }}
      >
        {showEntryModal ? (isDark ? '📝' : '✍️') : isDark ? '🌚' : '🌞'}
      </Animated.Text>

      {/* Entry Modal */}
      <Modal
        visible={showEntryModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowEntryModal(false);
          setIsEditing(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.entryBg }]}>
            <Text style={{ color: theme.entryText, fontSize: 16, marginBottom: 10 }}>
              {selectedDate}
            </Text>
            {isEditing ? (
              <TextInput
                value={editText}
                onChangeText={setEditText}
                style={[styles.input, { color: theme.entryText, borderColor: theme.accent }]}
                placeholder="Update your line"
                placeholderTextColor={isDark ? '#888' : '#aaa'}
              />
            ) : (
              <Text style={{ color: theme.entryText, fontSize: 18, marginBottom: 15 }}>
                {editText}
              </Text>
            )}
            <View style={{ flexDirection: 'row', marginBottom: 10 }}>
              {isEditing ? (
                <>
                  <Pressable
                    style={[styles.smallButton, { backgroundColor: theme.accent }]}
                    onPress={saveEdit}
                  >
                    <Text style={styles.smallButtonText}>Save</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.smallButton, { backgroundColor: 'grey' }]}
                    onPress={() => setIsEditing(false)}
                  >
                    <Text style={styles.smallButtonText}>Cancel</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Pressable
                    style={[styles.smallButton, { backgroundColor: theme.accent }]}
                    onPress={() => setIsEditing(true)}
                  >
                    <Text style={styles.smallButtonText}>Edit</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.smallButton, { backgroundColor: 'red' }]}
                    onPress={() => deleteEntry(editId)}
                  >
                    <Text style={styles.smallButtonText}>Delete</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.smallButton, { backgroundColor: 'grey' }]}
                    onPress={() => setShowEntryModal(false)}
                  >
                    <Text style={styles.smallButtonText}>Close</Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* Today's Entry */}
      <Text
        style={{
          color: theme.text,
          fontSize: 18,
          fontWeight: 'bold',
          marginBottom: 8,
          marginTop: 10,
        }}
      >
        Today's Entry
      </Text>
      {todaysEntry ? (
        <Pressable
          style={[styles.entryItem, { backgroundColor: theme.card }]}
          onPress={() => onDayPress({ dateString: todaysEntry.date })}
        >
          <Text style={{ color: theme.accent, fontWeight: 'bold' }}>
            {todaysEntry.date}
          </Text>
          <Text style={{ color: theme.text }}>{todaysEntry.text}</Text>
        </Pressable>
      ) : (
        <Text style={{ color: theme.text, fontStyle: 'italic', marginTop: 10 }}>
          No entry for today yet. Add one from the Daily Entry page!
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  button: { paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    padding: 22,
    borderRadius: 14,
    elevation: 6,
    alignItems: 'center',
  },
  smallButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    marginRight: 7,
  },
  smallButtonText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  entryItem: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    elevation: 2,
  },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    fontSize: 16,
    width: '100%',
    marginBottom: 10,
  },
});
