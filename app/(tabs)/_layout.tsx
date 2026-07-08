import { Tabs } from 'expo-router';
import { Dumbbell, Clock, Settings, Bell } from 'lucide-react-native';
import Colors from '@/constants/colors';

const TabLayout = () => (
  <Tabs
    screenOptions={{
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.textMuted,
      tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.divider },
      headerStyle: { backgroundColor: Colors.surface },
      headerTitleStyle: { color: Colors.text, fontWeight: '600' },
    }}
  >
    <Tabs.Screen
      name="workout"
      options={{
        title: 'Workout',
        tabBarIcon: ({ color }) => <Dumbbell size={22} color={color} />,
      }}
    />
    <Tabs.Screen
      name="history"
      options={{
        title: 'History',
        tabBarIcon: ({ color }) => <Clock size={22} color={color} />,
      }}
    />
    <Tabs.Screen
      name="reminders"
      options={{
        title: 'Reminders',
        tabBarIcon: ({ color }) => <Bell size={22} color={color} />,
      }}
    />
    <Tabs.Screen
      name="settings"
      options={{
        title: 'Settings',
        tabBarIcon: ({ color }) => <Settings size={22} color={color} />,
      }}
    />
  </Tabs>
);

export default TabLayout;
