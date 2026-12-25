import { Audio } from 'expo-av';
import { File, Paths } from 'expo-file-system';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { loadPlants } from './storage';
import { Button, styles } from './ui';

export default function SettingsScreen() {
  const [status, setStatus] = useState('Ready');

  const play = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(require('../assets/drop.wav'));
      sound.setOnPlaybackStatusUpdate((state) => {
        if (state.isLoaded && state.didJustFinish) {
          setStatus('Sound finished');
          sound.unloadAsync();
        }
      });
      await sound.playAsync();
    } catch (error) {
      setStatus(`Sound failed: ${error}`);
    }
  };

  const backup = async () => {
    try {
      const file = new File(Paths.document, 'plants.json');
      file.write(JSON.stringify(await loadPlants()));
      setStatus(`Backup saved, ${JSON.parse(await file.text()).length} plants`);
    } catch (error) {
      setStatus(`Backup failed: ${error}`);
    }
  };

  return (
    <View style={styles.page}>
      <Button title="Play drop sound" onPress={play} />
      <Button title="Save backup file" onPress={backup} />
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}
