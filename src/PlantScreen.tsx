import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import type { RootStack } from './types';
import { Button, styles } from './ui';

export default function PlantScreen({ route }: NativeStackScreenProps<RootStack, 'Plant'>) {
  const { plant } = route.params;
  const [status, setStatus] = useState('No reminder set');

  const remind = async () => {
    await Notifications.setNotificationChannelAsync('water', {
      name: 'Watering',
      importance: Notifications.AndroidImportance.HIGH,
    });
    const { granted } = await Notifications.requestPermissionsAsync();
    if (!granted) return setStatus('Notifications are off');
    await Notifications.scheduleNotificationAsync({
      content: { title: `Water the ${plant.name}`, body: `Every ${plant.everyDays} days` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: 'water' },
    });
    setStatus('Reminder set');
  };

  return (
    <View style={styles.page}>
      <Text style={styles.text}>{`${plant.name}: water every ${plant.everyDays} days`}</Text>
      <Button title="Remind me in 5 seconds" onPress={remind} />
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}
