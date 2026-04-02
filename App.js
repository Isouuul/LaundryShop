import React from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Auth screens
import LoginScreen from './UserScreen/LoginScreen';
import RegistrationScreen from './UserScreen/RegistrationScreen';
// Main screens
import DashboardScreen from './UserScreen/DashboardScreen';
import FindLaundryScreen from './UserScreen/FindLaundryScreen';
// Owner screens
import OwnerLoginScreen from './OwnerScreen/LoginScreen';
import OwnerRegistrationScreen from './OwnerScreen/RegistrationScreen';
import OwnerHomeScreen from './OwnerScreen/HomeScreen';
import OwnerOrderScreen from './OwnerScreen/OrderScreen';
import OwnerMyOrdersScreen from './OwnerScreen/MyOrdersScreen';
import OwnerReceiptScreen from './OwnerScreen/ReceiptScreen';
import OwnerMyAccountScreen from './OwnerScreen/MyAccountScreen';
import OwnerReportsScreen from './OwnerScreen/ReportsScreen';
import OwnerInventoryScreen from './OwnerScreen/InventoryScreen';
import ShopDetailScreen from './UserScreen/ShopDetailScreen';
import DirectionsScreen from './UserScreen/DirectionsScreen';
import ReceiptsScreen from './UserScreen/ReceiptsScreen';
import ReceiptDetailScreen from './UserScreen/ReceiptDetailScreen';
import ProfileScreen from './UserScreen/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const OwnerStack = createNativeStackNavigator();

// Owner Tab Navigator
function OwnerMainTabs({ route }) {
  const ownerData = route?.params?.ownerData || {};
  return (
    <Tab.Navigator
      screenOptions={({ route: tabRoute }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (tabRoute.name === 'OwnerHome') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (tabRoute.name === 'OwnerOrderTab') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (tabRoute.name === 'OwnerReceipts') {
            iconName = focused ? 'receipt' : 'receipt-outline';
          } else if (tabRoute.name === 'OwnerProfile') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#D4A853',
        tabBarInactiveTintColor: '#9CA3B8',
        tabBarStyle: {
          paddingBottom: 6,
          paddingTop: 6,
          height: 62,
          backgroundColor: '#0F1B2D',
          borderTopColor: 'rgba(212,168,83,0.1)',
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.3,
        },
      })}
    >
      <Tab.Screen
        name="OwnerHome"
        component={OwnerHomeScreen}
        initialParams={{ ownerData }}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="OwnerOrderTab"
        component={OwnerMyOrdersScreen}
        initialParams={{ ownerData }}
        options={{ tabBarLabel: 'My Orders' }}
      />
      <Tab.Screen
        name="OwnerReceipts"
        component={OwnerReceiptScreen}
        initialParams={{ ownerData }}
        options={{ tabBarLabel: 'Receipts' }}
      />
      <Tab.Screen
        name="OwnerProfile"
        component={OwnerMyAccountScreen}
        initialParams={{ ownerData }}
        options={{ tabBarLabel: 'My Account' }}
      />
    </Tab.Navigator>
  );
}



// Bottom Tab Navigator (after login)
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'FindLaundry') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'Receipts') {
            iconName = focused ? 'receipt' : 'receipt-outline';          } else if (route.name === 'Profile') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#1a3a5c',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          paddingBottom: 6,
          paddingTop: 6,
          height: 60,
          backgroundColor: '#fff',
          borderTopColor: '#eee',
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen name="Home" component={DashboardScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="FindLaundry" component={FindLaundryScreen} options={{ tabBarLabel: 'Find' }} />
      <Tab.Screen name="Receipts" component={ReceiptsScreen} options={{ tabBarLabel: 'Receipts' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{ headerShown: false }}
        >
          {/* Auth Flow */}
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Registration" component={RegistrationScreen} />

          {/* Main App (with bottom tabs) */}
          <Stack.Screen name="MainTabs" component={MainTabs} />

          {/* Stack screens accessible from tabs */}
          <Stack.Screen name="ShopDetail" component={ShopDetailScreen} />
          <Stack.Screen name="Directions" component={DirectionsScreen} />
          <Stack.Screen name="ReceiptDetail" component={ReceiptDetailScreen} />

          {/* Owner Flow */}
          <Stack.Screen name="OwnerLogin" component={OwnerLoginScreen} />
          <Stack.Screen name="OwnerRegistration" component={OwnerRegistrationScreen} />
          <Stack.Screen name="OwnerMainTabs" component={OwnerMainTabs} />
          <Stack.Screen name="OwnerOrder" component={OwnerOrderScreen} />
          <Stack.Screen name="OwnerReports" component={OwnerReportsScreen} />
          <Stack.Screen name="OwnerInventory" component={OwnerInventoryScreen} />
        </Stack.Navigator>
      </NavigationContainer>
      <Toast
        position="top"
        topOffset={50}
        visibilityTime={3000}
      />
    </>
  );
}
