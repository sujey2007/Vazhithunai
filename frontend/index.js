import { registerRootComponent } from 'expo';
import App from './src/App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// This ensures that whether you load the app in Expo Go or a native build,
// the environment is set up appropriately.
// It explicitly points to the App component exported from ./src/App.jsx
registerRootComponent(App);