import { Tabs as ExpoTabs, useRouter } from 'expo-router';
import { ArrowLeft, BookOpen, Calendar, Home, ShoppingBag, ShoppingCart, User } from 'lucide-react-native';
import { useContext, useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../src/constants/theme';
import { AuthContext } from '../../src/context/AuthContext';
import { CartContext } from '../../src/context/CartContext';

// ─── Componente de Botón Animado para la TabBar ──────────────────────────────
function TabBarButton({ isFocused, icon, onPress }) {
    const scale = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

    useEffect(() => {
        Animated.spring(scale, {
            toValue: isFocused ? 1 : 0,
            useNativeDriver: false,
            friction: 7,
            tension: 50,
        }).start();
    }, [isFocused]);

    const translateY = scale.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
    const circleScale = scale.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.tabButton}>
            <Animated.View style={[styles.iconWrapper, { transform: [{ translateY }] }]}>
                {/* Círculo activo con borde grueso (crea el recorte visual del estilo Figma) */}
                <Animated.View
                    style={[
                        styles.activeCircle,
                        { transform: [{ scale: circleScale }], opacity: circleScale }
                    ]}
                />
                <View style={styles.iconInner}>
                    {icon(isFocused ? theme.colors.primary : theme.colors.textMuted)}
                </View>
            </Animated.View>
        </TouchableOpacity>
    );
}

// ─── Custom Tab Bar ────────────────────────────────────────────────────────
function CustomTabBar({ state, descriptors, navigation }) {
    // Filtramos las rutas invisibles
    const routes = state.routes.filter(
        route => descriptors[route.key].options.href !== null
    );

    return (
        <View style={styles.tabBarWrapper}>
            <View style={styles.tabBarContainer}>
                {routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const isFocused = state.index === state.routes.findIndex(r => r.key === route.key);

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    return (
                        <TabBarButton
                            key={route.key}
                            isFocused={isFocused}
                            icon={(color) => options.tabBarIcon({ color })}
                            onPress={onPress}
                        />
                    );
                })}
            </View>
        </View>
    );
}

// ─── Componente Principal ──────────────────────────────────────────────────
export default function TabsLayout() {
    const auth = useContext(AuthContext) || {};
    const { cartCount = 0 } = useContext(CartContext) || {};
    const router = useRouter();

    const currentUser = auth.user || null;
    const currentRole = auth.primaryRole || '';
    const isAuthenticating = auth.isLoading || false;

    if (isAuthenticating) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    if (!currentUser) return null;

    const isAdmin = currentRole === 'administrador';
    const isStudent = currentRole === 'estudiante';
    const isInstructor = currentRole === 'instructor';
    const isClient = currentRole === 'cliente';

    const CartButton = () => (
        <TouchableOpacity
            onPress={() => router.push('/shop/cart')}
            style={{ marginRight: 20, position: 'relative', padding: 5 }}
        >
            <ShoppingCart color={theme.colors.primary} size={24} />
            {cartCount > 0 && (
                <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>{cartCount}</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    return (
        <ExpoTabs
            tabBar={(props) => <CustomTabBar {...props} />}
            screenOptions={{
                headerShown: true,
                headerShadowVisible: false,
                headerStyle: {
                    backgroundColor: theme.colors.white,
                    height: Platform.OS === 'ios' ? 110 : 90,
                },
                headerTitleStyle: {
                    ...theme.typography.title,
                    fontSize: 22,
                    fontWeight: '900',
                    color: theme.colors.primary,
                },
                headerLeft: () => router.canGoBack() ? (
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={styles.headerBackBtn}
                    >
                        <ArrowLeft color={theme.colors.primary} size={22} strokeWidth={2.5} />
                    </TouchableOpacity>
                ) : null,
                headerRight: () => <CartButton />,
            }}
        >
            <ExpoTabs.Screen
                name="home"
                options={{
                    title: 'Inicio',
                    tabBarIcon: ({ color }) => <Home color={color} size={24} strokeWidth={2.5} />,
                }}
            />

            <ExpoTabs.Screen
                name="tienda"
                options={{
                    title: 'Tienda',
                    tabBarIcon: ({ color }) => <ShoppingBag color={color} size={24} strokeWidth={2.5} />,
                }}
            />

            <ExpoTabs.Screen
                name="mis-clases"
                options={{
                    title: 'Mis Clases',
                    href: (isStudent || isInstructor) ? '/(tabs)/mis-clases' : null,
                    tabBarIcon: ({ color }) => <BookOpen color={color} size={24} strokeWidth={2.5} />,
                }}
            />

            <ExpoTabs.Screen
                name="eventos"
                options={{
                    title: 'Eventos',
                    href: !isAdmin ? '/(tabs)/eventos' : null,
                    tabBarIcon: ({ color }) => <Calendar color={color} size={24} strokeWidth={2.5} />,
                }}
            />

            <ExpoTabs.Screen
                name="perfil"
                options={{
                    title: 'Mi cuenta',
                    tabBarIcon: ({ color }) => <User color={color} size={24} strokeWidth={2.5} />,
                }}
            />
        </ExpoTabs>
    );
}

// ─── Estilos ───────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    tabBarWrapper: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'transparent',
        paddingBottom: Platform.OS === 'ios' ? 30 : 20,
        pointerEvents: 'box-none',
    },
    tabBarContainer: {
        flexDirection: 'row',
        backgroundColor: theme.colors.primary, // #0B0A1A (oscuro)
        marginHorizontal: 20,
        borderRadius: 28,
        height: 72,
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingHorizontal: 10,
        ...theme.shadows.heavy,
    },
    tabButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
    },
    iconWrapper: {
        width: 60,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeCircle: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFFFFF', // Blanco en lugar de verde neón
        borderRadius: 30,
        borderWidth: 6,
        borderColor: '#FCFCFC', // Gris clarito para el falso recorte (el color de tu página base)
    },
    iconInner: {
        zIndex: 2,
    },
    cartBadge: {
        position: 'absolute',
        right: -4,
        top: -4,
        backgroundColor: theme.colors.secondary,
        borderRadius: 12,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.colors.white,
        paddingHorizontal: 4,
    },
    cartBadgeText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
    },
    headerBackBtn: {
        marginLeft: 20,
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: theme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: theme.colors.border,
    }
});
