import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import MemosScreen from '../screens/MemosScreen';
import MemoEditScreen from '../screens/MemoEditScreen';
import TimerScreen from '../screens/TimerScreen';
import TasksScreen from '../screens/TasksScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MemoStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MemoList"
        component={MemosScreen}
        options={{ title: '备忘录', headerStyle: { backgroundColor: '#fff' } }}
      />
      <Stack.Screen
        name="MemoEdit"
        component={MemoEditScreen}
        options={({ route }: any) => ({
          title: route.params?.memoId ? '编辑备忘录' : '新建备忘录',
          headerStyle: { backgroundColor: '#fff' },
        })}
      />
    </Stack.Navigator>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="HomeMain"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

function TimerStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="TimerMain"
        component={TimerScreen}
        options={{
          title: '番茄钟',
          headerStyle: { backgroundColor: '#fff' },
        }}
      />
    </Stack.Navigator>
  );
}

function TasksStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="TasksMain"
        component={TasksScreen}
        options={{
          title: '任务清单',
          headerStyle: { backgroundColor: '#fff' },
        }}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Memos':
              iconName = focused ? 'document-text' : 'document-text-outline';
              break;
            case 'Timer':
              iconName = focused ? 'timer' : 'timer-outline';
              break;
            case 'Tasks':
              iconName = focused ? 'checkbox' : 'checkbox-outline';
              break;
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#999',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#eee',
          paddingBottom: 4,
          height: 56,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} options={{ tabBarLabel: '首页' }} />
      <Tab.Screen name="Memos" component={MemoStack} options={{ tabBarLabel: '备忘录' }} />
      <Tab.Screen name="Timer" component={TimerStack} options={{ tabBarLabel: '番茄钟' }} />
      <Tab.Screen name="Tasks" component={TasksStack} options={{ tabBarLabel: '任务' }} />
    </Tab.Navigator>
  );
}