import 'react-native-gesture-handler';

import RootNavigator from './src/navigation/root_navigator';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { getJSON, setJSON } from './src/storage/storage';
import Terms from './src/screens/terms_screen';
import * as SplashScreen from 'expo-splash-screen'
import { Barlow_400Regular, useFonts } from '@expo-google-fonts/barlow';
import { ChangaOne_400Regular } from '@expo-google-fonts/changa-one';
import { ActivityIndicator } from 'react-native';
import { TestsProvider } from './src/provider/test_provider';
import { TasksProvider } from './src/provider/tasks_provider';
import { ResultsProvider } from './src/provider/results_provider';
import { SQLiteProvider } from 'expo-sqlite';
import { initDatabase } from './src/db/database';

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({duration: 400, fade: true});

const TERMS_ACCEPTED_KEY = "quiz.termsAccepted";

export default function App() {
  SplashScreen.hideAsync();

  const [fontsReady] = useFonts({ChangaOne_400Regular, Barlow_400Regular});

  const [accepted, setAccepted] = useState<boolean | null>(null);

  useEffect(() => {
    hasAcceptedTerms()
      .then((value) => setAccepted(value ?? false))
      .catch(() => setAccepted(false))
  }, [accepted])

  const hasAcceptedTerms = (): Promise<boolean | null> => {
    return getJSON(TERMS_ACCEPTED_KEY);
  }

  const accept = () => {
    setJSON(TERMS_ACCEPTED_KEY, true);
    setAccepted(true);
  }

  if(!fontsReady || accepted === null){
    return <ActivityIndicator/>
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{flex: 1}} edges={['top','bottom','left','right']}>
        {accepted ? 
          <SQLiteProvider databaseName='quiz.db' onInit={initDatabase}>
            <TestsProvider>
              <TasksProvider>
                <ResultsProvider>
                  <RootNavigator/> 
                </ResultsProvider>
              </TasksProvider>
            </TestsProvider>
          </SQLiteProvider>
          : 
          <Terms onAccept={accept} />}
      </SafeAreaView>
    </SafeAreaProvider>
  )
}

