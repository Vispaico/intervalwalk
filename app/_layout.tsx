import { Stack } from 'expo-router';
import Colors from '@/constants/colors';

const RootLayout = () => (
  <Stack screenOptions={{
    headerShown: false,
    contentStyle: { backgroundColor: Colors.background },
  }} />
);

export default RootLayout;
