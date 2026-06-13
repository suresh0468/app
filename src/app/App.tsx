import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider} from 'react-redux';
import {setupStore} from './store';
import RootNavigator from './navigation/RootNavigator';
import { AppThemeProvider } from './providers/AppThemeProvider';

const store = setupStore();

function App(): React.JSX.Element {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppThemeProvider>
          <RootNavigator />
        </AppThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
