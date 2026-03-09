import { useRouter } from 'expo-router';
import { useContext, useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { theme } from '../../src/constants/theme';
import { AuthContext } from '../../src/context/AuthContext';
import { useToast } from '../../src/context/ToastContext';

const { width, height } = Dimensions.get('window');

// ── Main ─────────────────────────────────────────────────────────────────────
export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [showForgot, setShowForgot] = useState(false);
    const [isSendingReset, setIsSendingReset] = useState(false);
    const { login } = useContext(AuthContext);
    const toast = useToast();
    const router = useRouter();

    // Animaciones
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            })
        ]).start();
    }, [showForm, showForgot]); // Re-trigger on view change

    const handleLogin = async () => {
        if (!email || !contrasena) {
            toast.warning('Campos requeridos', 'Por favor ingresa tu email y contraseña.');
            return;
        }
        setIsLoading(true);
        const result = await login(email, contrasena);
        setIsLoading(false);
        if (result.success) {
            router.replace('/(tabs)/home');
        } else {
            toast.error('Error de inicio de sesión', result.error);
        }
    };

    const handleForgotPassword = async () => {
        if (!email) {
            toast.warning('Campo requerido', 'Por favor ingresa tu correo electrónico para recibir el enlace.');
            return;
        }
        setIsSendingReset(true);
        try {
            const api = require('../../src/services/api').default;
            const response = await api.post('/auth/request-password-reset', { email });
            toast.success('¡Enlace enviado!', response.data.message || 'Si el correo existe, te llegará un enlace.');
            setShowForgot(false);
        } catch (error) {
            console.error(error);
            toast.error('Error', error.response?.data?.message || 'Hubo un error al intentar enviar el correo. Intenta nuevamente.');
        } finally {
            setIsSendingReset(false);
        }
    };

    // ─── PANTALLA 1: Bienvenida ───────────────────────────────────────────────
    if (!showForm) {
        return (
            <Animated.View style={[s.page, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                {/* Marca top-left estilo Slope */}
                <View style={s.brandHeader}>
                    {/* <View style={s.brandIconBox}> */}
                    <View style={s.brandIconInner} />
                    {/* </View> */}
                    {/* <Text style={s.brandLogoText}>ONWHEELS</Text> */}
                </View>

                {/* Logo en el centro */}
                <View style={s.illustrationWrapper}>
                    <View style={s.logoContainer}>
                        <Image
                            source={require('../../assets/images/icon.png')}
                            style={{ width: '100%', height: '100%', resizeMode: 'contain' }}
                        />
                    </View>
                </View>

                <View style={s.textsWrapper}>
                    <Text style={s.heroTitleCentered}>PERFORMANCE SB</Text>
                    <Text style={s.heroSubCentered}>
                        Tu plataforma para agendar clases,{'\n'}y comprar tus productos favoritos.
                    </Text>
                </View>

                <View style={s.actionButtons}>
                    <Button
                        title="INICIAR SESIÓN"
                        onPress={() => setShowForm(true)}
                    />
                    <Button
                        title="REGISTRARSE"
                        variant="outline"
                        onPress={() => router.push('/auth/register')}
                    />
                </View>
            </Animated.View>
        );
    }

    // ─── PANTALLA 3: Olvidé mi contraseña ─────────────────────────────────────
    if (showForgot) {
        return (
            <KeyboardAvoidingView style={s.formPage} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={s.formScroll}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                        <TouchableOpacity style={s.backBtnMinimal} onPress={() => setShowForgot(false)}>
                            <Text style={s.backArrowMinimal}>←</Text>
                        </TouchableOpacity>

                        <Text style={s.formTitle}>Recuperar cuenta</Text>
                        <Text style={s.formSub}>Ingresa tu correo para recibir un enlace de recuperación</Text>

                        <View style={s.formFields}>
                            <Input
                                label="Correo Electrónico"
                                placeholder="correo@ejemplo.com"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                            />
                        </View>

                        <Button
                            title={isSendingReset ? 'ENVIANDO...' : 'ENVIAR ENLACE'}
                            onPress={handleForgotPassword}
                            disabled={isSendingReset}
                            isLoading={isSendingReset}
                        />
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>
        );
    }

    // ─── PANTALLA 2: Formulario ───────────────────────────────────────────────
    return (
        <KeyboardAvoidingView style={s.formPage} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView
                contentContainerStyle={s.formScroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                    {/* Botón volver estilo diseño */}
                    <TouchableOpacity style={s.backBtnMinimal} onPress={() => setShowForm(false)}>
                        <Text style={s.backArrowMinimal}>←</Text>
                    </TouchableOpacity>

                    {/* Título */}
                    <Text style={s.formTitle}>¡Bienvenido!</Text>
                    <Text style={s.formSub}>Ingresa para continuar</Text>

                    {/* Campos */}
                    <View style={s.formFields}>
                        <Input
                            label="Correo Electrónico"
                            placeholder="correo@ejemplo.com"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                        />
                        <Input
                            label="Contraseña"
                            placeholder="••••••••"
                            value={contrasena}
                            onChangeText={setContrasena}
                            secureTextEntry
                        />
                    </View>

                    {/* Botón login */}
                    <Button
                        title="INICIAR SESIÓN"
                        onPress={handleLogin}
                        disabled={isLoading}
                        isLoading={isLoading}
                        style={s.btnFormSolid}
                    />

                    {/* Olvidé contraseña */}
                    <TouchableOpacity style={s.forgotBtn} onPress={() => setShowForgot(true)}>
                        <Text style={s.forgotText}>¿Olvidaste tu contraseña?</Text>
                    </TouchableOpacity>

                    {/* Divisor */}
                    <View style={s.orRow}>
                        <View style={s.orLine} />
                        <Text style={s.orText}>o</Text>
                        <View style={s.orLine} />
                    </View>

                    {/* Social */}
                    <Text style={s.socialTitle}>Inicio de sesión con redes</Text>
                    <View style={s.socialRow}>
                        <TouchableOpacity style={s.socialBtnMinimal}>
                            <Text style={[s.socialBtnLetter, { color: '#DB4437' }]}>G</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={s.socialBtnMinimal}>
                            <Text style={[s.socialBtnLetter, { color: '#4267B2' }]}>f</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={s.socialBtnMinimal}>
                            <Text style={[s.socialBtnLetter, { color: '#000000' }]}></Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <View style={s.footer}>
                        <Text style={s.footerGray}>¿No tienes una cuenta? </Text>
                        <TouchableOpacity onPress={() => router.push('/auth/register')}>
                            <Text style={s.footerLink}>Regístrate</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const BLUE = theme.colors.primaryLight || '#E8EAFD';
const DARK = theme.colors.primary || '#0B0A1A';

const s = StyleSheet.create({
    // ── Splash ──────────────────────────────────────────────────────────────
    page: {
        flex: 1,
        backgroundColor: '#FCFCFC',
        paddingHorizontal: 32,
        paddingTop: 60,
        paddingBottom: 40,
    },
    brandHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    brandIconBox: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: DARK,
        justifyContent: 'center',
        alignItems: 'center',
    },
    brandIconInner: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: DARK,
        marginLeft: -4,
        marginTop: 4,
    },
    brandLogoText: {
        fontSize: 14,
        fontWeight: '900',
        letterSpacing: 2,
        color: DARK,
    },

    illustrationWrapper: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        width: width * 0.65,
        height: width * 0.65,
        justifyContent: 'center',
        alignItems: 'center',
    },

    textsWrapper: {
        alignItems: 'center',
        marginBottom: 40,
    },
    heroTitleCentered: {
        fontSize: 28,
        fontWeight: '900',
        color: DARK,
        letterSpacing: 1,
        marginBottom: 12,
    },
    heroSubCentered: {
        fontSize: 13,
        color: '#666666',
        fontWeight: '500',
        lineHeight: 22,
        textAlign: 'center',
        paddingHorizontal: 20,
    },

    actionButtons: {
        width: '100%',
        gap: 16,
    },

    // ── Formulario ──────────────────────────────────────────────────────────
    formPage: {
        flex: 1,
        backgroundColor: '#FCFCFC',
    },
    formScroll: {
        flexGrow: 1,
        paddingHorizontal: 32,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 40,
    },
    backBtnMinimal: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        marginBottom: 24,
        marginLeft: -10,
    },
    backArrowMinimal: {
        fontSize: 28,
        color: DARK,
        fontWeight: '300',
    },
    formTitle: {
        fontSize: 32,
        fontWeight: '800',
        color: DARK,
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    formSub: {
        fontSize: 15,
        color: '#8E8E93',
        fontWeight: '500',
        marginBottom: 48,
    },
    formFields: {
        marginBottom: 16,
    },
    btnFormSolid: {
        marginTop: 8,
    },
    forgotBtn: {
        alignSelf: 'center',
        marginTop: 16,
        marginBottom: 8,
    },
    forgotText: {
        fontSize: 12,
        color: DARK,
        fontWeight: '700',
    },
    orRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        marginVertical: 32,
        paddingHorizontal: 20,
    },
    orLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#E5E5EA',
    },
    orText: {
        fontSize: 12,
        color: '#8E8E93',
        fontWeight: '700',
    },
    socialTitle: {
        textAlign: 'center',
        fontSize: 12,
        color: '#8E8E93',
        fontWeight: '600',
        marginBottom: 20,
    },
    socialRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20,
    },
    socialBtnMinimal: {
        width: 46,
        height: 46,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    },
    socialBtnLetter: {
        fontSize: 22,
        fontWeight: '800',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        paddingTop: 48,
        marginTop: 'auto',
    },
    footerGray: {
        fontSize: 13,
        color: '#8E8E93',
        fontWeight: '500',
    },
    footerLink: {
        fontSize: 13,
        fontWeight: '800',
        color: DARK,
    },

    // ── Botones compartidos ──────────────────────────────────────────────────
    btnSolid: {
        width: '100%',
        height: 52,
        backgroundColor: DARK,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnSolidText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 2,
    },
    btnOutline: {
        width: '100%',
        height: 52,
        borderWidth: 1.5,
        borderColor: DARK,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FCFCFC',
    },
    btnOutlineText: {
        color: DARK,
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 2,
    },
});

