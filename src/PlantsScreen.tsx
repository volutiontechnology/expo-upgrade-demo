import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { FlatList, InteractionManager, Text, TouchableOpacity, View } from 'react-native';
import { loadPlants, savePlants } from './storage';
import type { Plant, RootStack } from './types';
import { Button, styles } from './ui';

const samples = ['Basil', 'Aloe', 'Monstera', 'Mint'];

export default function PlantsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStack>>();
  const [plants, setPlants] = useState<Plant[]>([]);

  useEffect(() => {
    // Wait until the opening animation is over before reading the storage.
    const task = InteractionManager.runAfterInteractions(() => {
      loadPlants().then(setPlants);
    });
    return () => task.cancel();
  }, []);

  const add = () => {
    const name = samples[plants.length % samples.length];
    const next = [...plants, { id: String(Date.now()), name, everyDays: 3 }];
    setPlants(next);
    savePlants(next);
  };

  return (
    <View style={styles.page}>
      <Button title="Add sample plant" onPress={add} />
      <FlatList
        data={plants}
        keyExtractor={(plant) => plant.id}
        ListEmptyComponent={<Text style={styles.text}>No plants yet</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('Plant', { plant: item })}>
            <Text style={styles.text}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
