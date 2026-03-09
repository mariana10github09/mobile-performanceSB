import { useNavigation, useRouter } from 'expo-router';
import { Camera, ChevronRight, LogOut, ShieldCheck, ShoppingBag, ShoppingCart, User } from 'lucide-react-native';
import { useContext, useLayoutEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { theme } from '../../src/constants/theme';
import { AuthContext } from '../../src/context/AuthContext';
import { useToast } from '../../src/context/ToastContext';
import api from '../../src/services/api';

export default function ProfileScreen() {
    const { user, primaryRole, logout } = useContext(AuthContext);
    const router = useRouter();
    const navigation = useNavigation();

    // Hide the default tab header to use our custom clean layout
    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    const [nombre, setNombre] = useState(user?.nombre || user?.nombre_completo || '');
    const [telefono, setTelefono] = useState(user?.telefono_usuario || '');
    const [isUpdating, setIsUpdating] = useState(false);
    const toast = useToast();

    const email = user?.email || '';
    const isAdmin = primaryRole === 'administrador';

    const handleLogout = async () => {
        if (Platform.OS === 'web') {
            const confirmed = window.confirm('¿Estás seguro que deseas salir?');
            if (confirmed) {
                await logout();
                router.replace('/auth/login');
            }
        } else {
            // Show warning toast — we can't do two-button toast, so we show an info and auto-logout after a second confirm
            toast.warning('Cerrar sesión', '¿Estás seguro? Toca de nuevo Cerrar sesión para confirmar.');
            // Store intent – on second tap within 4s, proceed
            if (handleLogout._pendingLogout) {
                clearTimeout(handleLogout._pendingLogout);
                handleLogout._pendingLogout = null;
                await logout();
                router.replace('/auth/login');
            } else {
                handleLogout._pendingLogout = setTimeout(() => {
                    handleLogout._pendingLogout = null;
                }, 4000);
            }
        }
    };

    const handleUpdateProfile = async () => {
        if (!nombre) {
            toast.warning('Campo requerido', 'El nombre no puede estar vacío.');
            return;
        }

        setIsUpdating(true);
        try {
            await api.put('/usuarios/perfil', {
                nombre_completo: nombre,
                telefono_usuario: telefono
            });

            toast.success('¡Perfil actualizado!', 'Tus datos han sido guardados correctamente.');
        } catch (error) {
            console.error(error);
            toast.error('Error', 'No se pudo actualizar el perfil.');
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Custom Header */}
            <View style={styles.customHeader}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    {/* Assuming the router can go back, but in tabs usually we just show title. I'll leave empty if not */}
                    <Text style={styles.headerTitle}>Mi Perfil</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

                    {/* Avatar Section */}
                    <View style={styles.avatarSection}>
                        <View style={styles.avatarContainer}>
                            <View style={styles.avatar}>
                                <User size={48} color={theme.colors.white} strokeWidth={1.5} />
                            </View>
                            <TouchableOpacity style={styles.editBadge}>
                                <Camera size={14} color={theme.colors.white} />
                            </TouchableOpacity>
                        </View>
                        {/* If we want to show Name and Email under avatar like in the Menu Screen */}
                        <Text style={styles.profileName}>{user?.nombre_completo || user?.nombre || 'Usuario'}</Text>
                        <Text style={styles.profileEmail}>{email}</Text>
                    </View>

                    {/* Basic Detail Form */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionHeaderTitle}>Detalles Básicos</Text>
                        <View style={styles.inputCard}>
                            <Input
                                label="Nombre completo"
                                value={nombre}
                                onChangeText={setNombre}
                                autoCapitalize="words"
                                placeholder="Ingresa tu nombre"
                            />
                        </View>
                    </View>

                    {/* Contact Detail Form */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionHeaderTitle}>Detalles de Contacto</Text>
                        <View style={styles.inputCard}>
                            <View style={styles.inputWrapperSpacing}>
                                <Input
                                    label="Número de móvil"
                                    value={telefono}
                                    onChangeText={setTelefono}
                                    keyboardType="phone-pad"
                                    placeholder="+57 300 000 0000"
                                />
                            </View>
                            <View style={styles.inputWrapperSpacing}>
                                <Input
                                    label="Correo Electrónico"
                                    value={email}
                                    onChangeText={() => { }}
                                    editable={false}
                                    style={{ opacity: 0.5 }}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Save Button */}
                    <Button
                        title="Actualizar Perfil"
                        onPress={handleUpdateProfile}
                        isLoading={isUpdating}
                        style={{ marginTop: 24, marginBottom: 20 }}
                    />

                    <View style={styles.divider} />

                    {/* Menu Actions (Notifications, History, etc) */}
                    <View style={styles.menuSection}>
                        <Text style={styles.sectionHeaderTitle}>Mi Actividad</Text>

                        <View style={styles.menuList}>
                            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/shop/cart')}>
                                <View style={styles.menuItemLeft}>
                                    <ShoppingCart size={22} color={theme.colors.textMuted} strokeWidth={2} />
                                    <Text style={styles.menuItemText}>Mi Carrito de Compras</Text>
                                </View>
                                <ChevronRight size={20} color={theme.colors.textMuted} />
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/shop/history')}>
                                <View style={styles.menuItemLeft}>
                                    <ShoppingBag size={22} color={theme.colors.textMuted} strokeWidth={2} />
                                    <Text style={styles.menuItemText}>Historial de Transacciones</Text>
                                </View>
                                <ChevronRight size={20} color={theme.colors.textMuted} />
                            </TouchableOpacity>

                            {isAdmin && (
                                <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(tabs)/home')}>
                                    <View style={styles.menuItemLeft}>
                                        <ShieldCheck size={22} color={theme.colors.textMuted} strokeWidth={2} />
                                        <Text style={styles.menuItemText}>Panel Administrativo</Text>
                                    </View>
                                    <ChevronRight size={20} color={theme.colors.textMuted} />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {/* Logout Action */}
                    <TouchableOpacity style={styles.logoutItem} onPress={handleLogout}>
                        <View style={styles.menuItemLeft}>
                            <LogOut size={22} color={theme.colors.error} strokeWidth={2} />
                            <Text style={[styles.menuItemText, { color: theme.colors.error, fontWeight: '700' }]}>
                                Cerrar Sesión
                            </Text>
                        </View>
                    </TouchableOpacity>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAFAFB', // Ligero fondo gris ultra limpio
    },
    customHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center', // Centrado tipo imagen de referencia
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FAFAFB',
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.primary,
        letterSpacing: -0.5,
    },
    scroll: {
        paddingHorizontal: 24,
        paddingTop: 10,
        paddingBottom: 120, // Padding para el tab bar animado
    },
    avatarSection: {
        alignItems: 'center',
        marginBottom: 35,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 110,
        height: 110,
        borderRadius: 55,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: theme.colors.white,
        ...theme.shadows.soft,
    },
    editBadge: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        backgroundColor: theme.colors.primaryLight,
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: theme.colors.white,
    },
    profileName: {
        fontSize: 22,
        fontWeight: '800',
        color: theme.colors.text,
        marginBottom: 4,
    },
    profileEmail: {
        fontSize: 14,
        color: theme.colors.textMuted,
        fontWeight: '500',
    },
    sectionContainer: {
        marginBottom: 24,
    },
    sectionHeaderTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: theme.colors.primary,
        marginBottom: 12,
        marginLeft: 4,
    },
    inputCard: {
        backgroundColor: theme.colors.white,
        borderRadius: 16,
        padding: 4, // Para que el Input tenga su propio espacio
        // borderWidth: 1,
        // borderColor: theme.colors.border,
    },
    inputWrapperSpacing: {
        marginBottom: 12,
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.border,
        marginVertical: 10,
    },
    menuSection: {
        marginTop: 16,
        marginBottom: 12,
    },
    menuList: {
        backgroundColor: theme.colors.white,
        borderRadius: 20,
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 18,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuItemText: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
        marginLeft: 16,
    },
    logoutItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center', // Para que se vea diferente y centrado, o alineado a la izquierda si queremos que fluya igual
        paddingVertical: 18,
        paddingHorizontal: 16,
        backgroundColor: theme.colors.white,
        borderRadius: 20,
        marginBottom: 20,
        marginTop: 10,
    }
});
