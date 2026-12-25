import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import React from 'react';
import { StatusBar } from 'react-native';
import PlantScreen from './PlantScreen';
import PlantsScreen from './PlantsScreen';
import SettingsScreen from './SettingsScreen';
import WeatherScreen from './WeatherScreen';
import type { RootStack, Tabs } from './types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const Tab = createBottomTabNavigator<Tabs>();
const Stack = createNativeStackNavigator<RootStack>();
const icons = { Plants: 'leaf', Weather: 'rainy', Settings: 'settings' } as const;

function Home() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#1F6F43',
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} color={color} size={size} />,
      })}>
      <Tab.Screen name="Plants" component={PlantsScreen} />
      <Tab.Screen name="Weather" component={WeatherScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar backgroundColor="#1F6F43" barStyle="dark-content" translucent={false} />
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
        <Stack.Screen name="Plant" component={PlantScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
