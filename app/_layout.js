import { Stack, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { TouchableOpacity } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { theme } from '../src/constants/theme';
import { AuthProvider } from '../src/context/AuthContext';
import { CartProvider } from '../src/context/CartContext';
import { ToastProvider } from '../src/context/ToastContext';

const BackButton = () => {
    const router = useRouter();
    return (
        <TouchableOpacity
            onPress={() => router.back()}
            style={{
                marginLeft: 10,
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: theme.colors.surface,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 1.5,
                borderColor: theme.colors.border,
            }}
        >
            <ArrowLeft color={theme.colors.primary} size={20} strokeWidth={2.5} />
        </TouchableOpacity>
    );
};

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <AuthProvider>
                <CartProvider>
                    <ToastProvider>
                        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
                            {/* Index redirige según auth */}
                            <Stack.Screen name="index" />
                            <Stack.Screen name="auth/login" />
                            <Stack.Screen name="auth/register" />
                            {/* Tabs protegidos */}
                            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                            {/* Rutas compartidas apiladas encima de los tabs */}
                            <Stack.Screen name="shop/[id]" options={{ headerShown: true, title: 'Detalles del producto', headerLeft: () => <BackButton /> }} />
                            <Stack.Screen name="shop/cart" options={{ headerShown: true, title: 'Carrito de compras', headerLeft: () => <BackButton /> }} />
                            <Stack.Screen name="shop/checkout" options={{ headerShown: true, title: 'Finalizar Compra', headerLeft: () => <BackButton /> }} />
                            <Stack.Screen name="shop/history" options={{ headerShown: true, title: 'Mis Compras', headerLeft: () => <BackButton /> }} />
                        </Stack>
                    </ToastProvider>
                </CartProvider>
            </AuthProvider>
        </SafeAreaProvider>
    );
}
