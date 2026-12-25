import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, styles } from './ui';

// Open-Meteo is free and needs no key. The place is fixed: the app never asks where you are.
const URL = 'https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current=temperature_2m,rain';

export default function WeatherScreen() {
  const [text, setText] = useState('Loading');

  const load = async () => {
    try {
      const response = await fetch(URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { current } = await response.json();
      setText(`Berlin now: ${current.temperature_2m} °C, rain ${current.rain} mm`);
    } catch (error) {
      setText(`Weather not available (${error instanceof Error ? error.message : error})`);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <View style={styles.page}>
      <Text style={styles.text}>{text}</Text>
      <Button title="Load again" onPress={load} />
    </View>
  );
}
