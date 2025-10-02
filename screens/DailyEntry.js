import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MAX_LENGTH = 100;

export default function DailyEntry({ navigation, isDark }) {
  const [text, setText] = useState('');

  const saveEntry = async () => {
    if (text.trim() === '') return;
    const existing = await AsyncStorage.getItem('entries');
    const entries = existing ? JSON.parse(existing) : [];
    const newEntries = [
      ...entries, 
      { id: Date.now().toString(), text, date: new Date().toLocaleDateString() }
    ];
    await AsyncStorage.setItem('entries', JSON.stringify(newEntries));
    setText('');
  };

  const backgroundColor = isDark ? '#121212' : '#f0f4f8';
  const inputBackground = isDark ? '#1e1e1e' : '#fff';
  const textColor = isDark ? '#fff' : '#000';

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Text style={{ alignSelf: 'flex-end', marginBottom: 5, color: textColor }}>
        {text.length} / {MAX_LENGTH}
      </Text>
      <TextInput
        style={[styles.input, { backgroundColor: inputBackground, color: textColor }]}
        placeholder="Write your line for today..."
        placeholderTextColor={isDark ? '#888' : '#666'}
        value={text}
        onChangeText={t => {
          if (t.length <= MAX_LENGTH) setText(t);
        }}
        maxLength={MAX_LENGTH}
      />

      <Pressable style={styles.button} onPress={saveEntry}>
        <Text style={styles.buttonText}>Save</Text>
      </Pressable>

      <Pressable style={[styles.button, { marginTop: 10 }]} onPress={() => navigation.navigate('Timeline')}>
        <Text style={styles.buttonText}>View Timeline</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  input: {
    borderColor: '#aaa',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
});
