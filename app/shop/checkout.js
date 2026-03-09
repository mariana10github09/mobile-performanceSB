import { useRouter } from 'expo-router';
import { ArrowLeft, CreditCard, DollarSign, MapPin, Phone, Repeat } from 'lucide-react-native';
import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../src/constants/theme';
import { AuthContext } from '../../src/context/AuthContext';
import { CartContext } from '../../src/context/CartContext';
import { useToast } from '../../src/context/ToastContext';
import api from '../../src/services/api';

const PAYMENT_METHODS = [
    { id: 'Efectivo', label: 'Efectivo', Icon: DollarSign },
    { id: 'Tarjeta', label: 'Tarjeta', Icon: CreditCard },
    { id: 'Transferencia', label: 'Transferencia', Icon: Repeat },
];

export default function CheckoutScreen() {
    const { cartItems, cartTotal, clearCart } = useContext(CartContext);
    const { user } = useContext(AuthContext);
    const router = useRouter();

    const [direccion, setDireccion] = useState('');
    const [telefono, setTelefono] = useState(user?.telefono_usuario || '');
    const [metodoPago, setMetodoPago] = useState('Efectivo');
    const [isLoading, setIsLoading] = useState(false);
    const [isInitializing, setIsInitializing] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchUserData = async () => {
            try {
                const res = await api.get('/ventas/mis-compras');
                if (isMounted) {
                    if (res.data && res.data.length > 0) {
                        const ultima = res.data[0];
                        if (ultima.direccion_envio) setDireccion(ultima.direccion_envio);
                        if (ultima.telefono_envio) setTelefono(ultima.telefono_envio);
                    }
                }
            } catch (error) {
                console.log('Error silenciado auth form', error);
            } finally {
                if (isMounted) setIsInitializing(false);
            }
        };
        fetchUserData();
        return () => { isMounted = false; };
    }, []);

    const toast = useToast();

    const handleConfirmOrder = async () => {
        if (!direccion.trim()) {
            toast.warning('Campo requerido', 'Por favor ingresa una dirección de envío válida.');
            return;
        }
        if (!telefono.trim()) {
            toast.warning('Campo requerido', 'Por favor ingresa un teléfono de contacto.');
            return;
        }

        setIsLoading(true);

        try {
            const items = cartItems.map(item => ({
                id_variante: item.id_variante,
                cantidad: item.cantidad
            }));

            const prePayload = {
                id_usuario: user?.id_usuario || user?.id,
                metodo_pago: metodoPago,
                items,
                direccion: direccion.trim(),
                telefono: telefono.trim()
            };

            await api.post('/ventas', prePayload);
            await clearCart();

            toast.success('¡Compra exitosa!', 'Tu pedido ha sido registrado correctamente.');
            setTimeout(() => router.replace('/shop/history'), 1800);
        } catch (err) {
            console.error(err);
            const message = err.response?.data?.mensaje || 'Hubo un error al procesar tu compra.';
            toast.error('Error en checkout', message);
        } finally {
            setIsLoading(false);
        }
    };

    if (isInitializing) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Cargando tu información...</Text>
            </View>
        );
    }

    const subtotal = cartTotal;
    const shipping = 0;
    const total = subtotal + shipping;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                    <ArrowLeft size={20} color={theme.colors.primary} strokeWidth={2.5} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Checkout</Text>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Order Summary Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Resumen del pedido</Text>

                    {cartItems.map((item, idx) => (
                        <View key={idx} style={[styles.itemRow, idx < cartItems.length - 1 && styles.itemRowBorder]}>
                            <View style={styles.itemQtyBadge}>
                                <Text style={styles.itemQtyText}>{item.cantidad}</Text>
                            </View>
                            <Text style={styles.itemName} numberOfLines={1}>{item.nombre}</Text>
                            <Text style={styles.itemPrice}>${(item.precio * item.cantidad).toLocaleString('es-CO')}</Text>
                        </View>
                    ))}

                    <View style={styles.divider} />

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal</Text>
                        <Text style={styles.summaryValue}>${subtotal.toLocaleString('es-CO')}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Envío</Text>
                        <Text style={[styles.summaryValue, { color: '#22C55E' }]}>Gratis</Text>
                    </View>

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>${total.toLocaleString('es-CO')}</Text>
                    </View>
                </View>

                {/* Shipping Info Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Datos de envío</Text>

                    {/* Address field */}
                    <Text style={styles.fieldLabel}>Dirección de entrega</Text>
                    <View style={styles.inputWrapper}>
                        <MapPin size={18} color={theme.colors.textMuted} style={styles.inputIcon} />
                        <TextInputField
                            placeholder="Cra 45 # 12-34, Apt 101"
                            value={direccion}
                            onChangeText={setDireccion}
                        />
                    </View>

                    {/* Phone field */}
                    <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Teléfono de contacto</Text>
                    <View style={styles.inputWrapper}>
                        <Phone size={18} color={theme.colors.textMuted} style={styles.inputIcon} />
                        <TextInputField
                            placeholder="300 000 0000"
                            value={telefono}
                            onChangeText={setTelefono}
                            keyboardType="phone-pad"
                        />
                    </View>
                </View>

                {/* Payment Method Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Método de pago</Text>
                    <View style={styles.paymentGrid}>
                        {PAYMENT_METHODS.map(({ id, label, Icon }) => {
                            const isActive = metodoPago === id;
                            return (
                                <TouchableOpacity
                                    key={id}
                                    style={[styles.payCard, isActive && styles.payCardActive]}
                                    onPress={() => setMetodoPago(id)}
                                    activeOpacity={0.8}
                                >
                                    <View style={[styles.payIconBox, isActive && styles.payIconBoxActive]}>
                                        <Icon size={20} color={isActive ? theme.colors.white : theme.colors.primary} strokeWidth={2} />
                                    </View>
                                    <Text style={[styles.payLabel, isActive && styles.payLabelActive]}>{label}</Text>
                                    {isActive && <View style={styles.payActiveIndicator} />}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                <View style={{ height: 30 }} />
            </ScrollView>

            {/* Floating Confirm Button */}
            <View style={styles.bottomBar}>
                <View style={styles.totalBarRow}>
                    <Text style={styles.totalBarLabel}>Total a pagar</Text>
                    <Text style={styles.totalBarValue}>${total.toLocaleString('es-CO')}</Text>
                </View>
                <TouchableOpacity
                    style={[styles.confirmBtn, isLoading && { opacity: 0.7 }]}
                    onPress={handleConfirmOrder}
                    disabled={isLoading}
                    activeOpacity={0.85}
                >
                    {isLoading
                        ? <ActivityIndicator color={theme.colors.white} />
                        : <Text style={styles.confirmBtnText}>Confirmar compra</Text>
                    }
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

// Minimal native input to avoid relying on custom Input component styling
import { TextInput } from 'react-native';
const TextInputField = ({ placeholder, value, onChangeText, keyboardType }) => (
    <TextInput
        style={styles2.input}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType || 'default'}
        placeholderTextColor={theme.colors.textMuted}
    />
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F6FA',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F6FA',
    },
    loadingText: {
        marginTop: 12,
        color: theme.colors.textMuted,
        fontSize: 14,
        fontWeight: '500',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: '#F5F6FA',
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 3,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.text,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 180,
    },

    // Card base
    card: {
        backgroundColor: theme.colors.white,
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: theme.colors.text,
        marginBottom: 16,
    },

    // Order Summary
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
    },
    itemRowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#F1F3F7',
    },
    itemQtyBadge: {
        width: 26,
        height: 26,
        borderRadius: 8,
        backgroundColor: theme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    itemQtyText: {
        fontSize: 13,
        fontWeight: '800',
        color: theme.colors.primary,
    },
    itemName: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.text,
        marginRight: 12,
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.text,
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F3F7',
        marginVertical: 14,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    summaryLabel: {
        fontSize: 14,
        color: theme.colors.textMuted,
        fontWeight: '500',
    },
    summaryValue: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.text,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
        paddingTop: 14,
        borderTopWidth: 1.5,
        borderTopColor: theme.colors.surface,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: '800',
        color: theme.colors.text,
    },
    totalValue: {
        fontSize: 20,
        fontWeight: '900',
        color: theme.colors.primary,
    },

    // Shipping Fields
    fieldLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: theme.colors.textMuted,
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F6FA',
        borderRadius: 14,
        paddingHorizontal: 14,
        height: 52,
    },
    inputIcon: {
        marginRight: 10,
    },

    // Payment Methods
    paymentGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    payCard: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 16,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#EAECF0',
        backgroundColor: theme.colors.white,
        position: 'relative',
        overflow: 'hidden',
    },
    payCardActive: {
        borderColor: theme.colors.primary,
        backgroundColor: '#F0F4FF',
    },
    payIconBox: {
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        marginBottom: 8,
    },
    payIconBoxActive: {
        backgroundColor: theme.colors.primary,
    },
    payLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.textMuted,
    },
    payLabelActive: {
        color: theme.colors.primary,
    },
    payActiveIndicator: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        backgroundColor: theme.colors.primary,
        borderBottomLeftRadius: 2,
        borderBottomRightRadius: 2,
    },

    // Bottom bar
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.colors.white,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 36,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 12,
    },
    totalBarRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    totalBarLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textMuted,
    },
    totalBarValue: {
        fontSize: 22,
        fontWeight: '900',
        color: theme.colors.primary,
    },
    confirmBtn: {
        backgroundColor: theme.colors.primary,
        height: 56,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 6,
    },
    confirmBtnText: {
        color: theme.colors.white,
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
});

const styles2 = StyleSheet.create({
    input: {
        flex: 1,
        height: '100%',
        fontSize: 15,
        color: theme.colors.text,
        fontWeight: '500',
    },
});
