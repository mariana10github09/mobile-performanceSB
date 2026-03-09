import { useRouter } from 'expo-router';
import { Calendar, ChevronRight, Package, ShoppingBag } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../src/constants/theme';
import api from '../../src/services/api';

export default function HistoryScreen() {
    const [compras, setCompras] = useState([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            const res = await api.get('/ventas/mis-compras');
            setCompras(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const formatearFecha = (fechaStr) => {
        const d = new Date(fechaStr);
        return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    };

    const renderItem = ({ item }) => {
        const qty = item.items?.length || 0;

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.7}
                onPress={() => router.push(`/shop/purchase/${item.id_venta}`)}
            >
                <View style={styles.iconContainer}>
                    <ShoppingBag color={theme.colors.primary} size={26} strokeWidth={2} />
                </View>
                <View style={styles.info}>
                    <View style={styles.headerRow}>
                        <Text style={styles.orderLabel}>Orden #{item.id_venta}</Text>
                        <View style={[styles.badge, item.estado === 'Entregada' || item.estado === 'Completado' ? styles.badgeSuccess : null]}>
                            <Text style={[styles.badgeText, item.estado === 'Entregada' || item.estado === 'Completado' ? styles.badgeTextSuccess : null]}>
                                {item.estado}
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.totalValue}>${Number(item.total).toLocaleString('es-CO')}</Text>

                    <View style={styles.metaRow}>
                        <Calendar size={14} color={theme.colors.textMuted} strokeWidth={2.5} />
                        <Text style={styles.itemCount}>{formatearFecha(item.fecha_venta)}</Text>
                    </View>

                    <View style={styles.metaRow}>
                        <Package size={14} color={theme.colors.textMuted} strokeWidth={2.5} />
                        <Text style={styles.itemCount}>{qty} artículo(s)</Text>
                    </View>
                </View>
                <View style={styles.chevronContainer}>
                    <ChevronRight color={theme.colors.border} strokeWidth={2.5} size={24} />
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {compras.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No has realizado compras todavía.</Text>
                </View>
            ) : (
                <FlatList
                    data={compras}
                    keyExtractor={i => i.id_venta.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                />
            )}
        </View>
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
    },
    list: {
        padding: theme.spacing.md,
        paddingBottom: 40,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: theme.colors.white,
        padding: theme.spacing.md,
        borderRadius: 20,
        marginBottom: 16,
        alignItems: 'center',
        ...theme.shadows.soft,
        borderColor: theme.colors.border,
        borderWidth: 1,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: theme.colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    info: {
        flex: 1,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    orderLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.textMuted,
    },
    totalValue: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.text,
        marginBottom: 8,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    itemCount: {
        fontSize: 13,
        fontWeight: '500',
        color: theme.colors.textMuted,
        marginLeft: 6,
    },
    chevronContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    badge: {
        backgroundColor: theme.colors.service2,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    badgeText: {
        color: theme.colors.warning,
        fontSize: 11,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    badgeSuccess: {
        backgroundColor: theme.colors.service3,
    },
    badgeTextSuccess: {
        color: theme.colors.success,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    emptyText: {
        color: theme.colors.textMuted,
        fontSize: 16,
    }
});
