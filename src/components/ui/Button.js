import { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text } from 'react-native';
import { theme } from '../../constants/theme';

export const Button = ({
    title,
    onPress,
    variant = 'primary', // primary, secondary, outline, light, text
    isLoading = false,
    disabled = false,
    style,
    textStyle
}) => {
    const getBackgroundColor = () => {
        if (disabled) return variant === 'text' || variant === 'outline' ? 'transparent' : '#E5E5EA';
        switch (variant) {
            case 'secondary': return theme.colors.secondary;
            case 'light': return theme.colors.primaryLight;
            case 'outline': return 'transparent';
            case 'text': return 'transparent';
            default: return theme.colors.primary;
        }
    };

    const getTextColor = () => {
        if (disabled) return theme.colors.textMuted;
        switch (variant) {
            case 'light': return theme.colors.primary;
            case 'outline': return theme.colors.primary;
            case 'text': return theme.colors.primary;
            default: return theme.colors.white;
        }
    };

    const scale = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scale, {
            toValue: 0.95,
            useNativeDriver: true,
            speed: 20,
            bounciness: 10,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
            speed: 20,
            bounciness: 10,
        }).start();
    };

    return (
        <Pressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled || isLoading}
            style={({ pressed }) => [
                styles.pressableContainer,
                style
            ]}
        >
            <Animated.View style={[
                styles.button,
                { backgroundColor: getBackgroundColor() },
                variant === 'outline' && styles.outlineButton,
                variant === 'soft' && { ...theme.shadows.soft },
                variant === 'primary' && { ...theme.shadows.medium },
                { transform: [{ scale }] }
            ]}>
                {isLoading ? (
                    <ActivityIndicator color={getTextColor()} />
                ) : (
                    <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
                        {title}
                    </Text>
                )}
            </Animated.View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    pressableContainer: {
        width: '100%',
    },
    button: {
        height: 56, // Altura más premium
        borderRadius: theme.borderRadius.lg,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.lg,
        width: '100%',
    },
    outlineButton: {
        borderWidth: 2,
        borderColor: theme.colors.primary,
    },
    text: {
        fontSize: 16,
        fontWeight: '800', // Más pesado para el look moderno
        letterSpacing: -0.2,
    }
});
