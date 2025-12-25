import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { CategoryDeepInsightsScreen } from './src/screens/CategoryDeepInsights';
import { MessageAnalyzerScreen } from './src/screens/MessageAnalyzer';
import { revenueCatService } from './src/services/revenuecat';

const Stack = createStackNavigator();

export default function App() {
  useEffect(() => {
    // Initialize RevenueCat on app launch
    revenueCatService.initialize();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen 
          name="CategoryDeepInsights" 
          component={CategoryDeepInsightsScreen}
          options={{ title: 'Category Deep Insights' }}
        />
        <Stack.Screen 
          name="MessageAnalyzer" 
          component={MessageAnalyzerScreen}
          options={{ title: 'Message Analyzer' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
