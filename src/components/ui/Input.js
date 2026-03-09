import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { theme } from '../../constants/theme';

export const Input = ({
    label,
    value,
    onChangeText,
    placeholder,
    error,
    secureTextEntry = false,
    keyboardType = 'default',
    style,
    autoCapitalize = 'none'
}) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={[styles.container, style]}>
            <View style={[
                styles.inputWrapper,
                isFocused && styles.inputWrapperFocused,
                error && styles.inputWrapperError
            ]}>
                <View style={styles.contentContainer}>
                    {label && <Text style={styles.label}>{label}</Text>}
                    <TextInput
                        style={styles.input}
                        value={value}
                        onChangeText={onChangeText}
                        placeholder={placeholder}
                        placeholderTextColor={theme.colors.textMuted}
                        secureTextEntry={secureTextEntry && !isPasswordVisible}
                        keyboardType={keyboardType}
                        autoCapitalize={autoCapitalize}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                    />
                </View>

                {secureTextEntry && (
                    <TouchableOpacity
                        onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                        style={styles.iconContainer}
                    >
                        {isPasswordVisible ? (
                            <EyeOff size={20} color={theme.colors.textMuted} />
                        ) : (
                            <Eye size={20} color={theme.colors.textMuted} />
                        )}
                    </TouchableOpacity>
                )}
            </View>

            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: theme.spacing.md,
        width: '100%',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.sm !== undefined ? theme.borderRadius.sm : 12, // Medium rounded borders
        borderWidth: 1.5,
        borderColor: theme.colors.border, // Visible border line as requested
        paddingHorizontal: theme.spacing.md,
        height: 64, // Altura más moderna y espaciosa
    },
    inputWrapperFocused: {
        borderColor: theme.colors.primary,
        backgroundColor: theme.colors.white,
        ...theme.shadows.soft,
    },
    inputWrapperError: {
        borderColor: theme.colors.error,
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    label: {
        fontSize: 12,
        fontWeight: '800',
        color: theme.colors.primary,
        marginBottom: 2,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    input: {
        fontSize: 16,
        color: theme.colors.text,
        fontWeight: '600',
        paddingVertical: 0,
    },
    iconContainer: {
        padding: 8,
    },
    errorText: {
        color: theme.colors.error,
        fontSize: 12,
        fontWeight: '700',
        marginTop: 6,
        marginLeft: 4,
    }
});
