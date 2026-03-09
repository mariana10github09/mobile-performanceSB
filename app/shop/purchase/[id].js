import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, CreditCard, MapPin, Package, Phone, ShoppingBag } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../../src/constants/theme';
import api from '../../../src/services/api';

export default function PurchaseDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();

    const [compra, setCompra] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadDetail();
    }, [id]);

    const loadDetail = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/ventas/${id}`);
            // Manejar si viene dentro de { venta: {...} } o si es directamente el objeto
            const data = res.data.venta ? res.data.venta : res.data;
            setCompra(data);
            setError(null);
        } catch (err) {
            console.error('Error cargando detalle', err);
            setError('No se pudo obtener el detalle de la compra.');
        } finally {
            setLoading(false);
        }
    };

    const formatearFecha = (fechaStr) => {
        const d = new Date(fechaStr);
        return d.toLocaleDateString('es-CO', {
            year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Cargando detalles...</Text>
            </SafeAreaView>
        );
    }

    if (error || !compra) {
        return (
            <SafeAreaView style={styles.center}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.backBtnError} onPress={() => router.back()}>
                    <Text style={styles.backBtnErrorText}>Volver atrás</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft color={theme.colors.primary} size={24} strokeWidth={2.5} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Detalle de Orden</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                <View style={styles.orderIdContainer}>
                    <ShoppingBag size={32} color={theme.colors.primary} strokeWidth={2} style={{ marginBottom: 12 }} />
                    <Text style={styles.orderIdText}>Orden #{compra.id_venta || id}</Text>
                    <Text style={styles.dateText}>{formatearFecha(compra.fecha_venta)}</Text>
                    <View style={[styles.badge, compra.estado === 'Entregada' ? styles.badgeSuccess : null]}>
                        <Text style={[styles.badgeText, compra.estado === 'Entregada' ? styles.badgeTextSuccess : null]}>{compra.estado}</Text>
                    </View>
                </View>

                {/* INFO */}
                <Text style={styles.sectionTitle}>Resumen de la Compra</Text>
                <View style={styles.card}>
                    <View style={styles.infoRow}>
                        <View style={styles.iconCircle}>
                            <CreditCard size={18} color={theme.colors.primary} strokeWidth={2} />
                        </View>
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Método de Pago</Text>
                            <Text style={styles.infoValue}>{compra.metodo_pago}</Text>
                        </View>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.infoRow}>
                        <View style={styles.iconCircle}>
                            <MapPin size={18} color={theme.colors.primary} strokeWidth={2} />
                        </View>
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Dirección de Envío</Text>
                            <Text style={styles.infoValue}>{compra.direccion_envio}</Text>
                        </View>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.infoRow}>
                        <View style={styles.iconCircle}>
                            <Phone size={18} color={theme.colors.primary} strokeWidth={2} />
                        </View>
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>Teléfono de Contacto</Text>
                            <Text style={styles.infoValue}>{compra.telefono || 'N/A'}</Text>
                        </View>
                    </View>
                </View>

                {/* ITEMS */}
                <Text style={styles.sectionTitle}>Artículos Adquiridos ({compra.items?.length || 0})</Text>
                <View style={styles.itemsCard}>
                    {compra.items?.map((item, idx) => (
                        <View key={idx} style={[styles.itemRow, idx === compra.items.length - 1 && styles.lastItemRow]}>
                            <View style={styles.itemIcon}>
                                <Package size={22} color={theme.colors.primary} strokeWidth={2} />
                            </View>
                            <View style={styles.itemInfo}>
                                <Text style={styles.itemName} numberOfLines={2}>
                                    {item.nombre_producto}
                                </Text>
                                <Text style={styles.itemVariant}>
                                    {item.nombre_color && item.nombre_color !== 'Único' ? `Color: ${item.nombre_color}` : ''}
                                    {(item.nombre_color && item.nombre_color !== 'Único' && item.nombre_talla && item.nombre_talla !== 'Única') ? ' | ' : ''}
                                    {item.nombre_talla && item.nombre_talla !== 'Única' ? `Talla: ${item.nombre_talla}` : ''}
                                </Text>
                                <Text style={styles.itemPrice}>
                                    {item.cantidad} x ${Number(item.precio_unitario).toLocaleString('es-CO')}
                                </Text>
                            </View>
                            <View style={styles.itemSubtotal}>
                                <Text style={styles.itemSubtotalText}>
                                    ${Number(item.cantidad * item.precio_unitario).toLocaleString('es-CO')}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={styles.totalContainer}>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Subtotal</Text>
                        <Text style={styles.totalValueSecondary}>${Number(compra.total).toLocaleString('es-CO')}</Text>
                    </View>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Envío</Text>
                        <Text style={styles.totalValueSecondary}>Gratis</Text>
                    </View>
                    <View style={styles.dividerTotal} />
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabelMain}>Total Pagado</Text>
                        <Text style={styles.totalValueMain}>${Number(compra.total).toLocaleString('es-CO')}</Text>
                    </View>
                </View>

                <View style={{ height: 60 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.surface,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
    },
    loadingText: {
        marginTop: 12,
        color: theme.colors.textMuted,
        fontSize: 14,
    },
    errorText: {
        color: theme.colors.error,
        fontSize: 16,
        marginBottom: 16,
        textAlign: 'center',
    },
    backBtnError: {
        padding: 10,
        backgroundColor: theme.colors.primary,
        borderRadius: 8,
    },
    backBtnErrorText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: theme.spacing.md,
        paddingTop: theme.spacing.sm,
        paddingBottom: theme.spacing.md,
        backgroundColor: theme.colors.surface,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.soft,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.text,
    },
    content: {
        padding: theme.spacing.md,
    },
    orderIdContainer: {
        alignItems: 'center',
        paddingVertical: 24,
        marginBottom: 8,
    },
    orderIdText: {
        fontSize: 26,
        fontWeight: '900',
        color: theme.colors.text,
        marginBottom: 8,
    },
    card: {
        backgroundColor: theme.colors.white,
        borderRadius: 24,
        padding: theme.spacing.lg,
        marginBottom: theme.spacing.lg,
        ...theme.shadows.soft,
        borderColor: theme.colors.border,
        borderWidth: 1.5,
    },
    itemsCard: {
        backgroundColor: theme.colors.white,
        borderRadius: 24,
        padding: theme.spacing.md,
        marginBottom: theme.spacing.lg,
        ...theme.shadows.soft,
        borderColor: theme.colors.border,
        borderWidth: 1.5,
    },
    badge: {
        backgroundColor: theme.colors.service2,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginTop: 12,
    },
    badgeText: {
        color: theme.colors.warning,
        fontSize: 12,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    badgeSuccess: {
        backgroundColor: theme.colors.service3,
    },
    badgeTextSuccess: {
        color: theme.colors.success,
    },
    dateText: {
        fontSize: 15,
        color: theme.colors.textMuted,
        fontWeight: '500',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.primary,
        marginBottom: 12,
        marginLeft: 8,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 4,
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    infoTextContainer: {
        marginLeft: 14,
        flex: 1,
    },
    infoLabel: {
        fontSize: 13,
        color: theme.colors.textMuted,
        fontWeight: '500',
        marginBottom: 4,
    },
    infoValue: {
        fontSize: 15,
        color: theme.colors.text,
        fontWeight: '700',
        lineHeight: 20,
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.border,
        marginVertical: 12,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    lastItemRow: {
        borderBottomWidth: 0,
        paddingBottom: 4,
    },
    itemIcon: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: theme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    itemInfo: {
        flex: 1,
    },
    itemName: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.text,
        marginBottom: 4,
    },
    itemVariant: {
        fontSize: 12,
        color: theme.colors.textMuted,
        fontWeight: '500',
        marginBottom: 6,
    },
    itemPrice: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.textMuted,
    },
    itemSubtotal: {
        alignItems: 'flex-end',
        justifyContent: 'center',
        marginLeft: 10,
    },
    itemSubtotalText: {
        fontSize: 15,
        fontWeight: '800',
        color: theme.colors.primary,
    },
    totalContainer: {
        backgroundColor: theme.colors.primary,
        borderRadius: 24,
        padding: 24,
        marginTop: 8,
        ...theme.shadows.medium,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    totalLabel: {
        fontSize: 15,
        color: 'rgba(255,255,255,0.7)',
        fontWeight: '500',
    },
    totalValueSecondary: {
        fontSize: 15,
        color: 'rgba(255,255,255,0.9)',
        fontWeight: '600',
    },
    dividerTotal: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.15)',
        marginVertical: 14,
    },
    totalLabelMain: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.white,
    },
    totalValueMain: {
        fontSize: 24,
        fontWeight: '900',
        color: theme.colors.white,
    }
});
