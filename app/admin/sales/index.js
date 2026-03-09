import { useRouter } from 'expo-router';
import { Edit3, ShoppingBag } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../../src/constants/theme';
import api from '../../../src/services/api';

export default function AdminSalesScreen() {
    const [ventas, setVentas] = useState([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        loadSales();
    }, []);

    const loadSales = async () => {
        try {
            setLoading(true);
            const res = await api.get('/ventas');
            setVentas(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const formatearFecha = (fechaStr) => {
        if (!fechaStr) return '';
        const d = new Date(fechaStr);
        return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={[styles.iconContainer, item.estado === 'Entregada' && { backgroundColor: '#E8F5E9' }]}>
                <ShoppingBag color={item.estado === 'Entregada' ? '#2E7D32' : theme.colors.primary} size={24} />
            </View>
            <View style={styles.info}>
                <Text style={styles.title} numberOfLines={1}>Orden #{item.id_venta}</Text>
                <Text style={styles.subtitle} numberOfLines={1}>{item.nombre_cliente} - {formatearFecha(item.fecha_venta)}</Text>
                <Text style={styles.meta} numberOfLines={1}>Total: ${Number(item.total).toLocaleString('es-CO')} | Estado: {item.estado}</Text>
            </View>
            <TouchableOpacity
                style={styles.editBtn}
                onPress={() => router.push(`/admin/sales/edit?id=${item.id_venta}`)}
            >
                <Edit3 size={20} color={theme.colors.primary} />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Gestión de Ventas</Text>
                <Text style={styles.subtitle}>Historial global de todas las órdenes</Text>
            </View>

            <FlatList
                data={ventas}
                keyExtractor={item => item.id_venta.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={loadSales} tintColor={theme.colors.primary} />
                }
                ListEmptyComponent={() => (
                    !loading && <Text style={styles.empty}>No se encontraron ventas registradas.</Text>
                )}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        padding: theme.spacing.lg,
        backgroundColor: theme.colors.primary,
    },
    title: {
        ...theme.typography.heading,
        color: theme.colors.white,
        fontSize: 24,
    },
    subtitle: {
        color: theme.colors.surface,
        opacity: 0.8,
    },
    list: {
        padding: theme.spacing.md,
        paddingBottom: 40,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: theme.colors.white,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        marginBottom: theme.spacing.md,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadows.soft,
        borderColor: theme.colors.border,
        borderWidth: 1.5,
    },
    iconContainer: {
        width: 46,
        height: 46,
        borderRadius: 8,
        backgroundColor: theme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    subtitle: {
        fontSize: 13,
        color: theme.colors.textMuted,
        marginBottom: 4,
    },
    meta: {
        fontSize: 12,
        color: theme.colors.secondary,
        fontWeight: '600',
    },
    editBtn: {
        padding: 10,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.md,
    },
    empty: {
        textAlign: 'center',
        marginTop: 40,
        color: theme.colors.textMuted,
    }
});
