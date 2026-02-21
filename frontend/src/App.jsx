import 'react-native-gesture-handler';
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Import Screens
import HomeScreen from './screens/HomeScreen';
import CardWriterScreen from './screens/CardWriterScreen';

const Tab = createBottomTabNavigator();

// Placeholder for missing screens
const Placeholder = () => null;

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            let iconName;
            if (route.name === 'Home') iconName = 'bus';
            else if (route.name === 'Passes') iconName = 'card';
            else if (route.name === 'Live') iconName = 'navigate';
            else if (route.name === 'Ticket') iconName = 'qr-code';
            else iconName = 'person';
            
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#FF3B30', // Chennai One Red
          tabBarInactiveTintColor: '#8E8E93',
          tabBarStyle: { height: 70, paddingBottom: 10, paddingTop: 10 },
          headerShown: false,
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Passes" component={CardWriterScreen} />
        <Tab.Screen name="Live" component={Placeholder} />
        <Tab.Screen name="Ticket" component={Placeholder} />
        <Tab.Screen name="Profile" component={Placeholder} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}