import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { theme } from '../../src/constants/theme';
import { useToast } from '../../src/context/ToastContext';
import api from '../../src/services/api';

const { width, height } = Dimensions.get('window');

export default function RegisterScreen() {
    const [nombre, setNombre] = useState('');
    const [telefono, setTelefono] = useState('');
    const [email, setEmail] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const toast = useToast();
    const router = useRouter();

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                delay: 100,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 600,
                delay: 100,
                useNativeDriver: true,
            })
        ]).start();
    }, []);

    const handleRegister = async () => {
        if (!nombre || !email || !contrasena) {
            toast.warning('Campos requeridos', 'Nombre, email y contraseña son obligatorios.');
            return;
        }

        setIsLoading(true);
        try {
            await api.post('/usuarios', {
                nombre_completo: nombre,
                telefono,
                email,
                contrasena,
                id_rol: 12
            });

            toast.success('¡Cuenta creada!', 'Por favor inicia sesión con tus credenciales.');
            setTimeout(() => router.back(), 1800);
        } catch (error) {
            console.error(error);
            const message = error.response?.data?.mensaje || 'Error al registrar la cuenta.';
            toast.error('Error al registrar', message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                    {/* Header section with back button */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                            <Text style={styles.backIcon}>←</Text>
                        </TouchableOpacity>
                        <Text style={styles.title}>Crea tu cuenta</Text>
                        <Text style={styles.subtitle}>Únete para empezar tu experiencia</Text>
                    </View>

                    {/* Form Section */}
                    <View style={styles.formCard}>
                        <Input
                            label="Nombre Completo"
                            placeholder="John Doe"
                            value={nombre}
                            onChangeText={setNombre}
                            autoCapitalize="words"
                        />

                        <Input
                            label="Teléfono"
                            placeholder="Opcional"
                            value={telefono}
                            onChangeText={setTelefono}
                            keyboardType="phone-pad"
                        />

                        <Input
                            label="Email"
                            placeholder="ejemplo@correo.com"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                        />

                        <Input
                            label="Contraseña"
                            placeholder="••••••••"
                            value={contrasena}
                            onChangeText={setContrasena}
                            secureTextEntry={true}
                        />

                        <View style={styles.buttonContainer}>
                            <Button
                                title="CREAR CUENTA"
                                onPress={handleRegister}
                                isLoading={isLoading}
                            />
                        </View>
                    </View>

                    {/* Footer section */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>¿Ya tienes una cuenta? </Text>
                        <TouchableOpacity onPress={() => router.back()}>
                            <Text style={styles.footerLink}>Inicia sesión</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                {/* Background Blobs */}
                <View style={styles.blob1} />
                <View style={styles.blob2} />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.white,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: theme.spacing.lg,
        paddingTop: height * 0.08,
        paddingBottom: 40,
    },
    header: {
        marginBottom: theme.spacing.xl,
        zIndex: 10,
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    backIcon: {
        fontSize: 24,
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    title: {
        ...theme.typography.heading,
        color: theme.colors.primary,
        marginBottom: 8,
    },
    subtitle: {
        ...theme.typography.body,
        fontSize: 18,
        color: theme.colors.textMuted,
        fontWeight: '600',
    },
    formCard: {
        backgroundColor: theme.colors.white,
        borderRadius: theme.borderRadius.xl,
        zIndex: 10,
    },
    buttonContainer: {
        marginTop: theme.spacing.lg,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 'auto',
        paddingTop: 40,
    },
    footerText: {
        ...theme.typography.body,
        color: theme.colors.textMuted,
    },
    footerLink: {
        ...theme.typography.body,
        color: theme.colors.primary,
        fontWeight: '800',
    },
    blob1: {
        position: 'absolute',
        top: -100,
        right: -100,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: theme.colors.primaryLight,
        opacity: 0.5,
        zIndex: 0,
    },
    blob2: {
        position: 'absolute',
        bottom: -50,
        left: -80,
        width: 250,
        height: 250,
        borderRadius: 125,
        backgroundColor: theme.colors.secondaryLight,
        opacity: 0.3,
        zIndex: 0,
    }
});
