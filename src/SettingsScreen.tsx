import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { loadPlants } from './storage';
import { Button, styles } from './ui';

export default function SettingsScreen() {
  const [status, setStatus] = useState('Ready');

  const player = useAudioPlayer(require('../assets/drop.wav'));
  const { didJustFinish, error } = useAudioPlayerStatus(player);

  useEffect(() => {
    if (error) setStatus(`Sound failed: ${error}`);
    else if (didJustFinish) setStatus('Sound finished');
  }, [didJustFinish, error]);

  // The player stays at the end after a sound, so go back to the start first.
  const play = async () => {
    await player.seekTo(0);
    player.play();
  };

  const backup = async () => {
    try {
      const file = new File(Paths.document, 'plants.json');
      await file.write(JSON.stringify(await loadPlants()));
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
