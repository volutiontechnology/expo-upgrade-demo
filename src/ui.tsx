import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export function Button({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.label}>{title}</Text>
    </TouchableOpacity>
  );
}

export const styles = StyleSheet.create({
  page: { flex: 1, padding: 20, backgroundColor: '#fff' },
  text: { fontSize: 18, marginVertical: 8, color: '#222' },
  row: { paddingVertical: 14, borderBottomWidth: 1, borderColor: '#ddd' },
  button: { backgroundColor: '#1F6F43', borderRadius: 8, padding: 14, marginVertical: 8 },
  label: { color: '#fff', fontSize: 16, textAlign: 'center' },
});
