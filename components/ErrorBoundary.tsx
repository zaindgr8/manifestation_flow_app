import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

interface Props {
    children: React.ReactNode;
}

interface State {
    hasError: boolean;
    errorMessage: string;
    errorStack: string;
}

/**
 * React Error Boundary — catches render errors that would otherwise cause
 * a blank/black screen in production builds (red screen only shows in __DEV__).
 *
 * Wrap this around the root of the app to ensure users always see a
 * recoverable screen rather than a frozen blank display.
 */
export class ErrorBoundary extends React.Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, errorMessage: '', errorStack: '' };
    }

    static getDerivedStateFromError(error: Error): State {
        return {
            hasError: true,
            errorMessage: error?.message || 'An unknown error occurred.',
            errorStack: error?.stack || '',
        };
    }

    componentDidCatch(error: Error, info: React.ErrorInfo) {
        console.error('[ErrorBoundary] Caught render error:', error, info);
    }

    handleRetry = () => {
        this.setState({ hasError: false, errorMessage: '', errorStack: '' });
    };

    render() {
        if (this.state.hasError) {
            return (
                <View style={styles.container}>
                    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                        <Text style={styles.emoji}>✦</Text>
                        <Text style={styles.title}>Something went wrong</Text>
                        <Text style={styles.subtitle}>
                            ManifestFlow encountered an unexpected issue. Please try again.
                        </Text>

                        <TouchableOpacity style={styles.button} onPress={this.handleRetry}>
                            <Text style={styles.buttonText}>RETRY</Text>
                        </TouchableOpacity>

                        {__DEV__ && (
                            <View style={styles.debugBox}>
                                <Text style={styles.debugTitle}>Debug Info (Dev only)</Text>
                                <Text style={styles.debugText}>{this.state.errorMessage}</Text>
                            </View>
                        )}
                    </ScrollView>
                </View>
            );
        }

        return this.props.children;
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050505',
    },
    content: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
    },
    emoji: {
        fontSize: 48,
        color: '#F4E0B9',
        marginBottom: 24,
        opacity: 0.6,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: 12,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.5)',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 40,
        maxWidth: 300,
    },
    button: {
        backgroundColor: '#F4E0B9',
        paddingVertical: 16,
        paddingHorizontal: 48,
        borderRadius: 16,
    },
    buttonText: {
        color: '#050505',
        fontWeight: '900',
        fontSize: 13,
        letterSpacing: 2,
    },
    debugBox: {
        marginTop: 40,
        backgroundColor: 'rgba(239, 68, 68, 0.06)',
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.2)',
        borderRadius: 12,
        padding: 16,
        width: '100%',
    },
    debugTitle: {
        color: '#F87171',
        fontWeight: '800',
        fontSize: 11,
        letterSpacing: 1,
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    debugText: {
        color: 'rgba(248, 113, 113, 0.8)',
        fontSize: 11,
        fontFamily: 'monospace',
        lineHeight: 16,
    },
});
