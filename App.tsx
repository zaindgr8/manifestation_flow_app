import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Platform, StyleSheet } from 'react-native';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ManifestProvider, useManifest } from './context/ManifestContext';
import { Onboarding } from './screens/Onboarding';
import { VisionWizard } from './screens/VisionWizard';
import { Timeline } from './screens/Timeline';
import { DailyAligner } from './screens/DailyAligner';
import { LifestyleSimulator } from './screens/LifestyleSimulator';
import { AuthScreen } from './screens/Auth';
import { ProfileScreen } from './screens/Profile';
import { StoreScreen } from './screens/Store';
import { TutorialOverlay } from './components/TutorialOverlay';
import { LayoutDashboard, Calendar, Wand2, User } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { requestNotificationPermissions } from './services/notificationService';

import Purchases, { LOG_LEVEL } from 'react-native-purchases';

const AppContent = () => {
    useEffect(() => {
        // RevenueCat Initialization
        Purchases.setLogLevel(LOG_LEVEL.VERBOSE);

        const setupRevenueCat = async () => {
            if (Platform.OS === 'ios') {
                Purchases.configure({ apiKey: 'appl_AqymkkDFRJAVDZUCdiLIzLffUuZ' });
                
                // Debug: Log the offerings to the console (like in the video)
                try {
                    const offerings = await Purchases.getOfferings();
                    console.log("=== REVENUECAT OFFERINGS ===");
                    console.log(JSON.stringify(offerings, null, 2));
                    console.log("============================");
                } catch (e) {
                    console.log("Could not fetch offerings:", e);
                }
            } else if (Platform.OS === 'android') {
                // Purchases.configure({ apiKey: '<revenuecat_project_google_api_key>' });
            }
        };

        setupRevenueCat();

        // Request Push Notification Permissions
        requestNotificationPermissions();
    }, []);

  const { currentScreen, setScreen, user, authUser, authLoading, isGuestMode, updateUser } = useManifest();

  // Loading State — use plain StyleSheet (no NativeWind) so it always renders on all devices
  if (authLoading) {
      return (
          <View style={loadingStyles.container}>
              <ActivityIndicator size="large" color="#F4E0B9" />
          </View>
      );
  }

  // Auth Guard
  if (!authUser && !isGuestMode) {
      return <AuthScreen />;
  }

  // Navigation Logic
  const renderScreen = () => {
    switch (currentScreen) {
      case 'ONBOARDING': return <Onboarding />;
      case 'WIZARD': return <VisionWizard />;
      case 'TIMELINE': return <Timeline />;
      case 'ALIGNER': return <DailyAligner />;
      case 'SIMULATOR': return <LifestyleSimulator />;
      case 'PROFILE': return <ProfileScreen />;
      case 'STORE': return <StoreScreen />;
      default: return <Onboarding />;
    }
  };

  // Bottom Tab Bar (Only show if onboarded and on main screens)
  const ShowTabBar = currentScreen !== 'ONBOARDING' && currentScreen !== 'WIZARD' && currentScreen !== 'STORE';

  return (
    <SafeAreaView style={appStyles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      
      {/* Main Content Area */}
      <View style={appStyles.content}>
        {renderScreen()}
      </View>

      {/* Floating Bottom Navigation */}
      {ShowTabBar && (
        <View style={tabBarStyles.container}>
          <BlurView intensity={30} tint="dark" style={tabBarStyles.blurView}>
            
            <TouchableOpacity 
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setScreen('TIMELINE');
              }}
              style={tabBarStyles.tab}
              activeOpacity={0.7}
            >
              <Calendar size={22} color={currentScreen === 'TIMELINE' ? '#F4E0B9' : '#9CA3AF'} strokeWidth={2.5} />
              <Text style={[
                tabBarStyles.tabText,
                currentScreen === 'TIMELINE' ? tabBarStyles.textGold : tabBarStyles.textGray
              ]}>VISION</Text>
            </TouchableOpacity>

             <TouchableOpacity 
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setScreen('SIMULATOR');
              }}
              style={tabBarStyles.tab}
              activeOpacity={0.7}
            >
              <Wand2 size={22} color={currentScreen === 'SIMULATOR' ? '#F4E0B9' : '#9CA3AF'} strokeWidth={2.5} />
              <Text style={[
                tabBarStyles.tabText,
                currentScreen === 'SIMULATOR' ? tabBarStyles.textGold : tabBarStyles.textGray
              ]}>VISUALIZE</Text>
            </TouchableOpacity>

            {/* Middle Action Button (Add) */}
            <View style={tabBarStyles.middleButtonContainer}>
              <TouchableOpacity 
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setScreen('WIZARD');
                }}
                style={tabBarStyles.middleButton}
                activeOpacity={0.9}
              >
                <Text style={tabBarStyles.middleButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setScreen('ALIGNER');
              }}
              style={tabBarStyles.tab}
              activeOpacity={0.7}
            >
              <LayoutDashboard size={22} color={currentScreen === 'ALIGNER' ? '#F4E0B9' : '#9CA3AF'} strokeWidth={2.5} />
              <Text style={[
                tabBarStyles.tabText,
                currentScreen === 'ALIGNER' ? tabBarStyles.textGold : tabBarStyles.textGray
              ]}>AFFIRM</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setScreen('PROFILE');
              }}
              style={tabBarStyles.tab}
              activeOpacity={0.7}
            >
              <User size={22} color={currentScreen === 'PROFILE' ? '#F4E0B9' : '#9CA3AF'} strokeWidth={2.5} />
              <Text style={[
                tabBarStyles.tabText,
                currentScreen === 'PROFILE' ? tabBarStyles.textGold : tabBarStyles.textGray
              ]}>PROFILE</Text>
            </TouchableOpacity>

          </BlurView>
        </View>
      )}

      {/* Tutorial Overlay */}
      <TutorialOverlay 
        visible={!!(user.isOnboarded && !user.hasSeenTutorial && ShowTabBar)}
        onComplete={() => updateUser({ hasSeenTutorial: true })}
      />
    </SafeAreaView>
  );
};

const loadingStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const appStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#050505',
  },
  content: {
    flex: 1,
  },
});

const tabBarStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 32,
    left: 24,
    right: 24,
    zIndex: 50,
  },
  blurView: {
    backgroundColor: 'rgba(20, 20, 20, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  tabText: {
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginTop: 6,
  },
  middleButtonContainer: {
    paddingHorizontal: 8,
  },
  middleButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F4E0B9',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -40,
    borderWidth: 4,
    borderColor: '#050505',
    shadowColor: '#F4E0B9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  middleButtonText: {
    fontSize: 30,
    color: '#050505',
    fontWeight: 'bold',
  },
  textGold: {
    color: '#F4E0B9',
  },
  textGray: {
    color: '#9CA3AF',
  },
});

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <ManifestProvider>
          <AppContent />
        </ManifestProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
