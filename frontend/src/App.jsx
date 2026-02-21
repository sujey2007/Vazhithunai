import 'react-native-gesture-handler';
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Import Screens
import HomeScreen from './screens/HomeScreen';
import CardWriterScreen from './screens/CardWriterScreen';

const Tab = createBottomTabNavigator();

// Placeholder for screens not yet implemented
const Placeholder = () => null;

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          /** * This hides the "Ghost" bar entirely while 
           * keeping the navigation logic functional.
           */
          tabBarStyle: { display: 'none' },
        }}
      >
        {/* The 'name' prop here must match what you use in 
           navigation.navigate() or your custom button logic.
        */}
        <Tab.Screen name="HOME" component={HomeScreen} />
        <Tab.Screen name="PASSES" component={CardWriterScreen} />
        <Tab.Screen name="LIVE" component={Placeholder} />
        <Tab.Screen name="TICKETS" component={Placeholder} />
        <Tab.Screen name="PROFILE" component={Placeholder} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}