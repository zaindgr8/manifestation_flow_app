import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform
} from 'react-native';
import { BlurView } from 'expo-blur';
import { 
  Sparkles, 
  Plus, 
  Calendar, 
  Wand2, 
  LayoutDashboard, 
  User,
  ChevronRight,
  X
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

interface TutorialOverlayProps {
  visible: boolean;
  onComplete: () => void;
}

const STEPS = [
  {
    title: "Welcome to ManifestFlow ✨",
    description: "Let's show you how to turn your dreams into reality.",
    buttonLabel: "Start Tour",
    position: 'center'
  },
  {
    title: "Create New Goal",
    description: "Tap here to create your manifestation goals",
    indicator: "1/5",
    position: 'nav-center'
  },
  {
    title: "The Vision Tab",
    description: "Your roadmap. Track your goals and future here.",
    indicator: "2/5",
    position: 'nav-left'
  },
  {
    title: "The VISUALIZE Tab",
    description: "Generate advance custom images of your dream scenario!",
    indicator: "3/5",
    position: 'nav-mid-left'
  },
  {
    title: "The Affirm Tab",
    description: "Get personalized morning and evening affirmations.",
    indicator: "4/5",
    position: 'nav-mid-right'
  },
  {
    title: "The Profile Tab",
    description: "Manage settings, photos, and your daily credits.",
    indicator: "5/5",
    position: 'nav-right'
  }
];

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ visible, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onComplete();
  };

  if (!visible) return null;

  const step = STEPS[currentStep];

  // Calculate cutout masks for each highlighted element
  const getCutout = () => {
    if (step.position === 'center') return null; // No cutout for intro
    
    const navBottom = 32;
    const navHeight = 64;
    const navTop = height - navBottom - navHeight;
    const paddingX = 16;
    const navLeft = 24;
    const centerBtnW = 72;
    const tabW = (width - 48 - (paddingX * 2) - centerBtnW) / 4;

    switch (step.position) {
      case 'nav-center':
        return { 
          left: (width / 2) - 30, 
          top: navTop - 18, 
          width: 60, 
          height: 60, 
          borderRadius: 30 
        };
      case 'nav-left':
        return { left: navLeft + paddingX, top: navTop, width: tabW, height: navHeight, borderRadius: 16 };
      case 'nav-mid-left':
        return { left: navLeft + paddingX + tabW, top: navTop, width: tabW, height: navHeight, borderRadius: 16 };
      case 'nav-mid-right':
        return { left: navLeft + paddingX + tabW * 2 + centerBtnW, top: navTop, width: tabW, height: navHeight, borderRadius: 16 };
      case 'nav-right':
        return { left: navLeft + paddingX + tabW * 3 + centerBtnW, top: navTop, width: tabW, height: navHeight, borderRadius: 16 };
      case 'card-button': {
        // The Visualize Yourself button sits below the card image (240px) + padding + title
        // On most phones this puts it at roughly 76% down the screen
        const approxTop = Math.round(height * 0.76);
        return { left: 40, top: approxTop, width: width - 80, height: 52, borderRadius: 28 };
      }
      default:
        return null;
    }
  };

  const getTooltipStyle = () => {
    const cutout = getCutout();
    if (!cutout) {
      return { alignSelf: 'center' as const, top: height * 0.35 };
    }

    if (step.position === 'card-button') {
      // Tooltip sits in the upper portion of the screen (top third),
      // well above the card, with tooltip arrow pointing down toward the button
      return {
        left: 40,
        top: Math.round(height * 0.30),
        width: width - 80,
      };
    }
    
    // For all bottom nav items, tooltip sits above the cutout
    if (step.position.startsWith('nav-')) {
      const bottomClearance = height - cutout.top + 20; 
      
      let alignOptions: any = { bottom: bottomClearance };
      if (step.position === 'nav-left' || step.position === 'nav-mid-left') {
        alignOptions.left = cutout.left;
      } else if (step.position === 'nav-right' || step.position === 'nav-mid-right') {
        alignOptions.right = width - (cutout.left + cutout.width);
      } else {
        alignOptions.alignSelf = 'center';
      }
      return alignOptions;
    }

    return { alignSelf: 'center' as const, top: height * 0.35 };
  };

  const renderMask = () => {
    const cutout = getCutout();
    if (!cutout) {
      return <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(5, 5, 5, 0.8)' }]} pointerEvents="none" />;
    }

    const BORDER_SIZE = Math.max(width, height);
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Dark overlay with hole cut out */}
        <View
          style={{
            position: 'absolute',
            left: cutout.left - BORDER_SIZE,
            top: cutout.top - BORDER_SIZE,
            width: cutout.width + BORDER_SIZE * 2,
            height: cutout.height + BORDER_SIZE * 2,
            borderWidth: BORDER_SIZE,
            borderColor: 'rgba(5, 5, 5, 0.85)',
            borderRadius: cutout.borderRadius ? BORDER_SIZE + cutout.borderRadius : 0,
          }}
        />
        {/* Gold highlight ring around the spotlight area */}
        <View
          style={{
            position: 'absolute',
            left: cutout.left - 3,
            top: cutout.top - 3,
            width: cutout.width + 6,
            height: cutout.height + 6,
            borderWidth: 2.5,
            borderColor: 'rgba(244, 224, 185, 0.85)',
            borderRadius: cutout.borderRadius ? cutout.borderRadius + 3 : 0,
            shadowColor: '#F4E0B9',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 10,
          }}
        />
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        {renderMask()}
        
        <TouchableOpacity style={styles.topSkipBtn} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip Tutorial</Text>
          <X size={14} color="rgba(255,255,255,0.4)" />
        </TouchableOpacity>

        <View style={[styles.tooltipContainer, getTooltipStyle()]}>
          <BlurView intensity={40} tint="dark" style={styles.card}>
            {step.indicator && (
              <Text style={styles.indicator}>{step.indicator}</Text>
            )}
            <Text style={styles.title}>{step.title}</Text>
            <Text style={styles.description}>{step.description}</Text>

            <TouchableOpacity onPress={handleNext} style={styles.nextBtn}>
              <Text style={styles.nextBtnText}>
                {currentStep === 0 ? step.buttonLabel : currentStep === STEPS.length - 1 ? "DONE" : "Next"}
              </Text>
              {currentStep < STEPS.length - 1 && <ChevronRight size={16} color="#050505" strokeWidth={3} />}
            </TouchableOpacity>
          </BlurView>
          
          {/* Arrow pointing down toward the highlighted element */}
          {step.position === 'card-button' && <View style={styles.triangleDown} />}
          {/* Arrow pointing down toward nav bar elements */}
          {step.position.startsWith('nav-') && <View style={styles.triangleDown} />}
        </View>

      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    paddingTop: 60,
  },
  topSkipBtn: {
    alignSelf: 'flex-end',
    marginRight: 20,
    marginTop: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 100,
  },
  skipText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  tooltipContainer: {
    position: 'absolute',
    width: 260,   // default; overridden inline for card-button step
    alignItems: 'center',
    zIndex: 50,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(20, 20, 20, 0.75)',
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  triangleDown: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: 'rgba(20, 20, 20, 0.75)',
    marginTop: -1,
  },
  triangleUp: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'rgba(20, 20, 20, 0.75)',
    marginBottom: -1,
  },
  indicator: {
    color: '#F4E0B9',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 8,
    opacity: 0.8,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '500',
  },
  nextBtn: {
    backgroundColor: '#F4E0B9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    width: '100%',
    gap: 6,
  },
  nextBtnText: {
    color: '#050505',
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  }
});
