import { AlertTriangle, Ban, Bell, CheckCheck, Info, X } from 'lucide-react-native';
import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ─── Toast config ───────────────────────────────────────────────────────────────
const TOAST_TYPES = {
    neutral: {
        background: '#F3F4F6',
        iconColor: '#374151',
        Icon: Info,
    },
    info: { // Neutral blue
        background: '#EFF6FF',
        iconColor: '#3B82F6',
        Icon: Bell,
    },
    success: {
        background: '#ECFDF5',
        iconColor: '#10B981',
        Icon: CheckCheck,
    },
    warning: {
        background: '#FFF7ED',
        iconColor: '#EA580C',
        Icon: AlertTriangle,
    },
    error: {
        background: '#FEF2F2',
        iconColor: '#EF4444',
        Icon: Ban,
    },
};

// ─── Context ─────────────────────────────────────────────────────────────────────
const ToastContext = createContext(null);

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used inside ToastProvider');
    return ctx;
};

// ─── Single Toast Item ────────────────────────────────────────────────────────────
const ToastItem = ({ toast, onHide }) => {
    const translateY = useRef(new Animated.Value(-120)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        Animated.parallel([
            Animated.spring(translateY, { toValue: 0, useNativeDriver: false, tension: 80, friction: 10 }),
            Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: false }),
        ]).start();
    }, []);

    const dismiss = useCallback(() => {
        Animated.parallel([
            Animated.timing(translateY, { toValue: -120, duration: 250, useNativeDriver: false }),
            Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: false }),
        ]).start(() => onHide(toast.id));
    }, [toast.id]);

    React.useEffect(() => {
        const timer = setTimeout(dismiss, toast.duration || 4000);
        return () => clearTimeout(timer);
    }, []);

    const cfg = TOAST_TYPES[toast.type] || TOAST_TYPES.neutral;
    const { Icon, background, iconColor } = cfg;

    return (
        <Animated.View style={[styles.toastRow, { transform: [{ translateY }], opacity }]}>
            <View style={[styles.toast, { backgroundColor: background }]}>
                <View style={styles.iconWrap}>
                    <Icon size={22} color={iconColor} strokeWidth={2} />
                </View>
                <View style={styles.textWrap}>
                    <Text style={styles.toastTitle}>{toast.title}</Text>
                    {toast.message ? <Text style={styles.toastMessage}>{toast.message}</Text> : null}
                </View>
                <TouchableOpacity style={styles.closeBtn} onPress={dismiss} hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                    <X size={16} color="#9CA3AF" strokeWidth={2.5} />
                </TouchableOpacity>
            </View>
        </Animated.View>
    );
};

// ─── Provider ─────────────────────────────────────────────────────────────────────
export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);

    const show = useCallback(({ type = 'info', title, message, duration = 4000 }) => {
        const id = ++idRef.current;
        setToasts(prev => [...prev, { id, type, title, message, duration }]);
    }, []);

    // Convenience helpers
    const neutral = useCallback((title, message, duration) => show({ type: 'neutral', title, message, duration }), [show]);
    const info = useCallback((title, message, duration) => show({ type: 'info', title, message, duration }), [show]);
    const success = useCallback((title, message, duration) => show({ type: 'success', title, message, duration }), [show]);
    const warning = useCallback((title, message, duration) => show({ type: 'warning', title, message, duration }), [show]);
    const error = useCallback((title, message, duration) => show({ type: 'error', title, message, duration }), [show]);

    const hide = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ show, neutral, info, success, warning, error }}>
            {children}
            {/* Toast overlay */}
            <View style={styles.container} pointerEvents="box-none">
                <SafeAreaView edges={['top']} style={styles.safeArea} pointerEvents="box-none">
                    {toasts.map(toast => (
                        <ToastItem key={toast.id} toast={toast} onHide={hide} />
                    ))}
                </SafeAreaView>
            </View>
        </ToastContext.Provider>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        elevation: 9999,
    },
    safeArea: {
        paddingHorizontal: 16,
    },
    toastRow: {
        marginBottom: 8,
    },
    toast: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 16,
        paddingVertical: 14,
        paddingHorizontal: 16,
        boxShadow: '0px 4px 12px rgba(0,0,0,0.05)',
        elevation: 4,
    },
    iconWrap: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        boxShadow: '0px 2px 4px rgba(0,0,0,0.05)',
        elevation: 2,
    },
    textWrap: {
        flex: 1,
        marginRight: 8,
    },
    toastTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 2,
    },
    toastMessage: {
        fontSize: 13,
        color: '#6B7280',
        lineHeight: 18,
    },
    closeBtn: {
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        backgroundColor: 'rgba(0,0,0,0.04)',
    },
});
