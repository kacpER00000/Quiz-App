import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/home_screen';
import QuizScreen from '../screens/quiz_screen';
import { HomeStackParamList, RootDrawerParamList } from './types';
import { createDrawerNavigator } from '@react-navigation/drawer';
import ResultsScreen from '../screens/results_screen';
import DrawerContent from './drawer_content';
import ScoreScreen from '../screens/score_screen';

const Stack = createNativeStackNavigator<HomeStackParamList>();
const Drawer = createDrawerNavigator<RootDrawerParamList>();

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ 
          title: 'Quiz', 
          headerTitleStyle: {
            fontFamily: 'ChangaOne_400Regular',
            fontSize: 20,
          }    
        }} 
      />
      <Stack.Screen 
        name="Quiz" 
        component={QuizScreen} 
        options={{ 
          title: 'Test',
          headerTitleStyle: {
            fontFamily: 'ChangaOne_400Regular',
            fontSize: 20,
          }  
        }}
      />
      <Stack.Screen 
        name="Score" 
        component={ScoreScreen} 
        options={{
          title: 'Wynik',
          headerTitleStyle: {
            fontFamily: 'ChangaOne_400Regular',
            fontSize: 20,
          }    
        }}
        
        />
    </Stack.Navigator>
  );
}


export default function RootNavigator() {
return (
    <NavigationContainer>
      <Drawer.Navigator 
        drawerContent={(props) => <DrawerContent {...props} />}
        screenOptions={{
          headerTitleStyle: {
            fontFamily: 'ChangaOne_400Regular',
          },
          drawerLabelStyle: {
            fontFamily: 'Barlow_400Regular', 
            fontWeight: 'bold'
          }
        }}
        >
        <Drawer.Screen 
          name="Main" 
          component={HomeStack} 
          options={{ 
            title: 'Ekran główny',
            popToTopOnBlur: true,
            drawerLabelStyle: {
                  fontFamily: 'Barlow_400Regular',
            },
            headerTitleStyle: {
              fontFamily: 'ChangaOne_400Regular',
            },
          }} 
        />
        <Drawer.Screen 
          name="Results" 
          component={ResultsScreen} 
          options={{ 
            title: 'Wyniki',
            drawerLabelStyle: {
              fontFamily: 'Barlow_400Regular',
            },
            headerTitleStyle: {
              fontFamily: 'ChangaOne_400Regular',
            },
          
          }} 
        />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}