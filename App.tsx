import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppProvider } from './src/context/AppContext';
import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import LogSessionScreen from './src/screens/LogSessionScreen';
import WeeklySummaryScreen from './src/screens/WeeklySummaryScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import { theme } from './src/styles/theme';

const Stack = createStackNavigator();

const App: React.FC = () => {
  return (
    <PaperProvider theme={theme}>
      <AppProvider>
        <NavigationContainer>
          <StatusBar barStyle="light-content" backgroundColor={theme.colors.primary} />
          <Stack.Navigator
            initialRouteName="Onboarding"
            screenOptions={{
              headerStyle: {
                backgroundColor: theme.colors.primary,
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          >
            <Stack.Screen 
              name="Onboarding" 
              component={OnboardingScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Home" 
              component={HomeScreen}
              options={{ title: 'Winz' }}
            />
            <Stack.Screen 
              name="LogSession" 
              component={LogSessionScreen}
              options={{ title: 'Log Session' }}
            />
            <Stack.Screen 
              name="WeeklySummary" 
              component={WeeklySummaryScreen}
              options={{ title: 'Weekly Summary' }}
            />
            <Stack.Screen 
              name="Dashboard" 
              component={DashboardScreen}
              options={{ title: 'Dashboard' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </PaperProvider>
  );
};

export default App;