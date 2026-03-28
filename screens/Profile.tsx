import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Platform, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { useManifest } from '../context/ManifestContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Camera, Upload, LogOut, ChevronLeft, User as UserIcon, Shield, Bell, Heart, ShieldCheck, Sparkles, CreditCard, Zap } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Gender } from '../types';
import RNDateTimePicker from '@react-native-community/datetimepicker';
import { auth } from '../services/firebase';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

export const ProfileScreen: React.FC = () => {
    const { user, updateUser, setScreen, logout, isGuestMode, purchasePro, purchaseCredits } = useManifest();
    const [name, setName] = useState(user.name);
    const [gender, setGender] = useState<Gender | ''>(user.gender || '');
    const [dob, setDob] = useState(user.dob || '');
    const [selfie, setSelfie] = useState<string | null>(user.selfieUrl);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);

    useEffect(() => {
        if (user.name !== name) setName(user.name);
        if (user.gender !== gender) setGender(user.gender || '');
        if (user.dob !== dob) setDob(user.dob || '');
        if (user.selfieUrl !== selfie) setSelfie(user.selfieUrl);
    }, [user]);

    const handleSave = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setIsSaving(true);
        try {
            await updateUser({
                name,
                gender: gender as Gender,
                dob,
                selfieUrl: selfie
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Success', 'Your quantum identity has been updated.');
        } catch (e) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert('Error', 'Failed to update profile.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleLogout = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        Alert.alert(
            "Close Portal",
            isGuestMode
                ? "Are you sure? Your temporary guest progress will be permanently lost."
                : "Are you sure you want to logout? Your progress is safe.",
            [
                { text: "Stay", style: "cancel" },
                {
                    text: isGuestMode ? "Delete & Logout" : "Logout",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await logout();
                        } catch (e) {
                            console.error("Logout failed", e);
                        }
                    }
                }
            ]
        );
    };

    const pickImage = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            const uri = result.assets[0].uri;
            // Show the image immediately in the UI (optimistic)
            setSelfie(uri);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            // Auto-save: upload to Firebase Storage right away so image persists
            // even if the user navigates away without tapping "Synchronize Identity".
            setIsUploadingImage(true);
            try {
                await updateUser({ selfieUrl: uri });
            } catch (e) {
                console.error('Auto-save of profile image failed:', e);
            } finally {
                setIsUploadingImage(false);
            }
        }
    };

    const handleUpgrade = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setScreen('STORE');
    };

    const handleTopUp = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setScreen('STORE');
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            {/* Header */}
            <View style={styles.headerWrapper}>
                <View style={styles.headerRow}>
                    <TouchableOpacity
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setScreen('TIMELINE');
                        }}
                        style={styles.backBtn}
                    >
                        <ChevronLeft size={24} color="#F4E0B9" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>MY PROFILE</Text>
                    <TouchableOpacity
                        onPress={handleLogout}
                        style={styles.logoutBtn}
                    >
                        <LogOut size={20} color="#ef4444" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Profile Image Section */}
            <View style={styles.profileSection}>
                <View style={styles.relative}>
                    <View style={styles.avatarFrame}>
                        {selfie ? (
                            <Image source={{ uri: selfie }} style={styles.avatarImage} />
                        ) : (
                            <UserIcon size={48} color="#F4E0B9" opacity={0.3} />
                        )}
                        {isUploadingImage && (
                            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}>
                                <ActivityIndicator color="#F4E0B9" />
                            </View>
                        )}
                    </View>
                    <TouchableOpacity
                        onPress={pickImage}
                        style={styles.cameraBtn}
                    >
                        <Camera size={16} color="#050505" />
                    </TouchableOpacity>
                </View>
                <View style={styles.nameContainer}>
                    <Text style={styles.headerTitle}>{name || 'Seeker'}</Text>
                    <View style={styles.freqAligned}>
                        <Sparkles size={12} color="#F4E0B9" />
                        <Text style={styles.freqText}>Frequency Aligned</Text>
                    </View>
                </View>
            </View>

            {/* Subscription & Credits Card */}
            <View style={styles.cardSection}>
                <View style={styles.subCard}>
                    <View style={styles.bgIcon}>
                        <Zap size={80} color="#F4E0B9" />
                    </View>

                    <View style={styles.planRow}>
                        <View>
                            <Text style={styles.planLabel}>Current Plan</Text>
                            <Text className="text-2xl font-black text-white">{user.subscription?.plan === 'PRO' ? 'MANIFESTOR PRO' : 'BASIC (Free)'}</Text>
                        </View>
                        {user.subscription?.plan === 'FREE' && (
                            <TouchableOpacity onPress={handleUpgrade} style={styles.upgradeBtn}>
                                <Text style={styles.upgradeBtnText}>Upgrade</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <TouchableOpacity 
                        activeOpacity={0.8}
                        onPress={() => setScreen('STORE')}
                        style={styles.creditsBtn}
                    >
                        <View style={styles.zapIcon}>
                            <Zap size={20} color="#F4E0B9" fill="#F4E0B9" />
                        </View>
                        <View>
                            <Text style={styles.creditsText}>{user.credits?.balance || 0} Credits</Text>
                            <Text style={styles.creditsSub}>Tap to refill</Text>
                        </View>
                        <View style={styles.storeBadge}>
                            <Text style={styles.storeBadgeText}>STORE</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Form Section */}
            <View style={styles.formSection}>
                <View style={styles.formCard}>
                    <Input
                        label="User Name"
                        value={name}
                        onChangeText={setName}
                        placeholder="Your name in this timeline"
                    />

                    <View style={styles.mt2}>
                        <Text style={styles.genderLabel}>Gender</Text>
                        <View style={styles.genderRow}>
                            {['Male', 'Female', 'Non-Binary'].map((g) => (
                                <TouchableOpacity
                                    key={g}
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        setGender(g as Gender);
                                    }}
                                    style={[styles.genderBtn, gender === g && styles.genderBtnActive]}
                                >
                                    <Text style={[styles.genderText, gender === g && styles.genderTextActive]}>{g}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setShowDatePicker(true);
                        }}
                        activeOpacity={0.7}
                        style={styles.mt6}
                    >
                        <View style={styles.pointerNone}>
                            <Input
                                label="Date Of Birth"
                                value={dob}
                                editable={false}
                                placeholder="Select Earthly Entry Date"
                            />
                        </View>
                    </TouchableOpacity>
                </View>

                {showDatePicker && (
                    <View style={styles.datePickerCard}>
                        <RNDateTimePicker
                            value={dob ? new Date(dob) : new Date()}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={(event, date) => {
                                if (Platform.OS === 'android') setShowDatePicker(false);
                                if (date) {
                                    setDob(date.toISOString().split('T')[0]);
                                }
                            }}
                            maximumDate={new Date()}
                        />
                        {Platform.OS === 'ios' && (
                            <Button variant="secondary" onPress={() => setShowDatePicker(false)}>Confirm Date</Button>
                        )}
                    </View>
                )}

                <View style={styles.mt4}>
                    <Button loading={isSaving} onPress={handleSave}>SAVE CHANGES</Button>
                </View>

                {/* Footer Badges */}
                <View style={styles.footerBadges}>
                    <View style={styles.badgeItem}>
                        <ShieldCheck size={20} color="#F4E0B9" />
                        <Text style={styles.badgeText}>Encrypted</Text>
                    </View>
                    <View style={styles.badgeItem}>
                        <Sparkles size={20} color="#F4E0B9" />
                        <Text style={styles.badgeText}>Personalized</Text>
                    </View>
                </View>
            </View>

            <View style={styles.versionWrapper}>
                <Text style={styles.versionText}>ManifestFlow v1.0.0-PRO</Text>
            </View>
        </ScrollView>
    );
};

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050505',
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 100,
        paddingTop: 64,
    },
    headerWrapper: {
        paddingHorizontal: 24,
        marginBottom: 40,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backBtn: {
        width: 48,
        height: 48,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ translateX: -8 }],
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '900',
        color: '#FFFFFF',
        letterSpacing: -1,
    },
    logoutBtn: {
        width: 48,
        height: 48,
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ translateX: -8 }],
    },
    profileSection: {
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 40,
    },
    relative: {
        position: 'relative',
    },
    avatarFrame: {
        width: 128,
        height: 128,
        borderRadius: 64,
        borderWidth: 2,
        borderColor: 'rgba(244, 224, 185, 0.3)',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        shadowColor: '#F4E0B9',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 8,
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    uploadingOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cameraBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#F4E0B9',
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 4,
        borderColor: '#050505',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    nameContainer: {
        marginTop: 24,
        alignItems: 'center',
    },
    nameText: {
        fontSize: 24,
        fontWeight: '900',
        color: '#FFFFFF',
        letterSpacing: -1,
    },
    freqAligned: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 4,
    },
    freqText: {
        fontSize: 11,
        color: 'rgba(244, 224, 185, 0.8)',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    cardSection: {
        paddingHorizontal: 24,
        marginBottom: 32,
    },
    subCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderWidth: 1,
        borderColor: 'rgba(244, 224, 185, 0.3)',
        borderRadius: 24,
        padding: 24,
        position: 'relative',
        overflow: 'hidden',
    },
    bgIcon: {
        position: 'absolute',
        top: 0,
        right: 0,
        padding: 16,
        opacity: 0.1,
    },
    planRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 24,
    },
    planLabel: {
        fontSize: 11,
        color: '#F4E0B9',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginBottom: 4,
    },
    planValue: {
        fontSize: 24,
        fontWeight: '900',
        color: '#FFFFFF',
    },
    upgradeBtn: {
        backgroundColor: '#F4E0B9',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
    },
    upgradeBtnText: {
        fontSize: 10,
        fontWeight: '900',
        color: '#050505',
        textTransform: 'uppercase',
    },
    creditsBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    zapIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(244, 224, 185, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    creditsText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 18,
    },
    creditsSub: {
        color: '#9CA3AF',
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    storeBadge: {
        marginLeft: 'auto',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    storeBadgeText: {
        fontSize: 10,
        fontWeight: '900',
        color: '#F4E0B9',
        textTransform: 'uppercase',
    },
    formSection: {
        paddingHorizontal: 24,
        gap: 24,
    },
    formCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.02)',
        padding: 24,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 10,
    },
    mt2: {
        marginTop: 8,
    },
    mt6: {
        marginTop: 24,
    },
    genderLabel: {
        fontSize: 11,
        color: '#F4E0B9',
        fontWeight: '700',
        marginLeft: 4,
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginBottom: 12,
    },
    genderRow: {
        backgroundColor: 'rgba(5, 5, 5, 0.5)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 16,
        flexDirection: 'row',
        overflow: 'hidden',
        padding: 6,
    },
    genderBtn: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
    },
    genderBtnActive: {
        backgroundColor: '#F4E0B9',
        shadowColor: '#F4E0B9',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 5,
    },
    genderText: {
        fontSize: 11,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
        color: '#6B7280',
    },
    genderTextActive: {
        color: '#050505',
    },
    pointerNone: {
        pointerEvents: 'none',
    },
    datePickerCard: {
        backgroundColor: 'rgba(20, 20, 20, 0.9)',
        borderRadius: 24,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    mt4: {
        marginTop: 16,
    },
    footerBadges: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 32,
        paddingTop: 24,
    },
    badgeItem: {
        alignItems: 'center',
        opacity: 0.7,
    },
    badgeText: {
        fontSize: 12,
        color: '#9CA3AF',
        fontWeight: '700',
        textTransform: 'uppercase',
        marginTop: 8,
    },
    versionWrapper: {
        marginTop: 40,
        marginBottom: 32,
    },
    versionText: {
        textAlign: 'center',
        color: '#9CA3AF',
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 4,
    },
});

