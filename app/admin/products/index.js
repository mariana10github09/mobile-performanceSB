import { useRouter } from 'expo-router';
import { Box, Edit3, Search } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../../src/constants/theme';
import api from '../../../src/services/api';

const API_SERVER = api.defaults.baseURL; // Usar el baseURL configurado en el servicio api

export default function AdminProductsScreen() {
    const [productos, setProductos] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            setLoading(true);
            const res = await api.get('/productos');
            setProductos(res.data);
            setFiltered(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (text) => {
        setSearch(text);
        if (!text) {
            setFiltered(productos);
        } else {
            const lower = text.toLowerCase();
            setFiltered(productos.filter(p =>
                p.nombre_producto?.toLowerCase().includes(lower) ||
                p.nombre_categoria?.toLowerCase().includes(lower)
            ));
        }
    };

    const renderItem = ({ item }) => {
        let imageUrl = null;
        if (item.imagenes && item.imagenes.length > 0) {
            imageUrl = item.imagenes[0].url_imagen;
            if (imageUrl && !imageUrl.startsWith('http')) {
                imageUrl = `${API_SERVER}${imageUrl}`;
            }
        }

        return (
            <View style={styles.card}>
                <View style={styles.imageContainer}>
                    {imageUrl ? (
                        <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
                    ) : (
                        <Box color={theme.colors.textMuted} size={24} />
                    )}
                </View>
                <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={2}>{item.nombre_producto}</Text>
                    <Text style={styles.category} numberOfLines={1}>{item.nombre_categoria || 'Sin Categoría'}</Text>
                    <Text style={styles.price}>${Number(item.precio).toLocaleString('es-CO')}</Text>
                </View>
                <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => router.push(`/admin/products/edit?id=${item.id_producto}`)}
                >
                    <Edit3 size={20} color={theme.colors.primary} />
                </TouchableOpacity>
            </View>
        )
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Gestión de Productos</Text>
                <Text style={styles.subtitle}>{productos.length} items en inventario</Text>
            </View>

            <View style={styles.searchContainer}>
                <Search size={20} color={theme.colors.textMuted} style={{ marginRight: 8 }} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Buscar productos..."
                    value={search}
                    onChangeText={handleSearch}
                />
            </View>

            <FlatList
                data={filtered}
                keyExtractor={item => item.id_producto.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={loadProducts} tintColor={theme.colors.primary} />
                }
                ListEmptyComponent={() => (
                    !loading && <Text style={styles.empty}>No se encontraron productos.</Text>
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
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
        marginHorizontal: theme.spacing.lg,
        marginTop: -20,
        borderRadius: theme.borderRadius.md,
        paddingHorizontal: theme.spacing.md,
        height: 50,
        ...theme.shadows.soft,
        borderColor: theme.colors.border,
        borderWidth: 1.5,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    searchInput: {
        flex: 1,
        height: '100%',
        color: theme.colors.text,
    },
    list: {
        padding: theme.spacing.md,
        paddingTop: 30, // compensar la busqueda que sube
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
    imageContainer: {
        width: 60,
        height: 60,
        borderRadius: 8,
        backgroundColor: theme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 14,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    category: {
        fontSize: 12,
        color: theme.colors.textMuted,
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    price: {
        fontSize: 15,
        color: theme.colors.primary,
        fontWeight: '700',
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
