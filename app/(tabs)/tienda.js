import { useRouter } from 'expo-router';
import { Circle, Layers, LayoutGrid, MoveRight, Plus, Search, Shirt } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { FlatList, Image, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../src/constants/theme';
import api from '../../src/services/api';

const API_SERVER = 'http://192.168.20.175:3000'; // Sincronizado con api.js (IP Sena)

const CATEGORY_ICONS = {
    'Todos': LayoutGrid,
    'Tablas': Layers, // Aproximación
    'Ruedas': Circle,
    'Ropa': Shirt,
};

export default function TiendaScreen() {
    const [productos, setProductos] = useState([]);
    const [filteredProductos, setFilteredProductos] = useState([]);
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    const [selectedCategory, setSelectedCategory] = useState('Todos');

    const loadProducts = async () => {
        try {
            setIsLoading(true);
            const res = await api.get('/productos');
            setProductos(res.data);
            setFilteredProductos(res.data);
        } catch (err) {
            console.error("Error cargando productos", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const dynamicCategories = [...new Set(productos.map(p => p.nombre_categoria).filter(Boolean))];
    const categories = ['Todos', ...dynamicCategories];

    const handleSearch = (text) => {
        setSearch(text);
        filterProducts(text, selectedCategory);
    };

    const handleCategorySelect = (category) => {
        setSelectedCategory(category);
        filterProducts(search, category);
    };

    const filterProducts = (searchText, category) => {
        let filtered = productos;
        if (searchText) {
            filtered = filtered.filter(p =>
                p.nombre_producto.toLowerCase().includes(searchText.toLowerCase())
            );
        }
        if (category !== 'Todos') {
            filtered = filtered.filter(p => p.nombre_categoria === category);
        }
        setFilteredProductos(filtered);
    };

    const getCategoryIcon = (catName, color, size) => {
        const IconComponent = CATEGORY_ICONS[catName] || LayoutGrid;
        return <IconComponent color={color} size={size} strokeWidth={2} />;
    };

    const renderProduct = ({ item }) => {
        let imageUrl = null;
        if (item.imagenes && item.imagenes.length > 0) {
            imageUrl = item.imagenes[0].url_imagen;
            if (imageUrl && !imageUrl.startsWith('http')) {
                imageUrl = `${API_SERVER}${imageUrl}`;
            }
        }

        let renderColors = [];
        if (item.variantes && item.variantes.length > 0) {
            const colorSet = new Set();
            item.variantes.forEach(v => {
                let cHex = v.color_hex;
                let cName = v.nombre_color;
                if (cName && cName.includes('#')) cHex = cName;
                if (cHex && !colorSet.has(cHex)) {
                    colorSet.add(cHex);
                    renderColors.push(cHex);
                }
            });
        }

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.9}
                onPress={() => router.push(`/shop/${item.id_producto}`)}
            >
                <View style={styles.imageContainer}>
                    {imageUrl ? (
                        <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
                    ) : (
                        <View style={styles.noImage}><Text style={styles.noImageText}>Sin imagen</Text></View>
                    )}
                </View>

                <View style={styles.infoContainer}>
                    <Text style={styles.title} numberOfLines={1}>{item.nombre_producto}</Text>

                    <View style={styles.priceRow}>
                        <Text style={styles.price}>${Number(item.precio).toLocaleString('es-CO')}</Text>

                        {/* Real Colors */}
                        <View style={styles.ratingRow}>
                            <View style={styles.colorDots}>
                                {renderColors.slice(0, 4).map((cHex, idx) => (
                                    <View
                                        key={idx}
                                        style={[
                                            styles.dot,
                                            { backgroundColor: cHex, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' }
                                        ]}
                                    />
                                ))}
                            </View>
                        </View>
                    </View>
                </View>

                {/* Floating Add Button */}
                <TouchableOpacity
                    style={styles.floatingAddBtn}
                    onPress={() => router.push(`/shop/${item.id_producto}`)} // Podría despachar add to cart directo
                >
                    <Plus size={20} color={theme.colors.white} strokeWidth={3} />
                </TouchableOpacity>

            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>

            <View style={styles.searchContainer}>
                <Search size={22} color={theme.colors.textMuted} style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search..."
                    value={search}
                    onChangeText={handleSearch}
                    placeholderTextColor={theme.colors.textMuted}
                />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Promo Banner */}
                <View style={styles.bannerContainer}>
                    <View style={styles.bannerTextContent}>
                        <Text style={styles.bannerTitle}>Ride the{'\n'}Streets</Text>
                        <Text style={styles.bannerSubtitle}>Toda la cultura skater a tu alcance</Text>

                        <TouchableOpacity style={styles.bannerBtn}>
                            <Text style={styles.bannerBtnText}>Explorar</Text>
                            <MoveRight size={14} color={theme.colors.white} style={{ marginLeft: 4, marginTop: 1 }} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.bannerImagePlaceholder}>
                        {/* Aquí iría la foca/patineta u otra imagen en .png con fondo transparente */}
                        <Image
                            source={require('../../assets/images/skater-illustration.png')}
                            style={styles.bannerImage}
                            resizeMode="contain"
                        />
                    </View>
                </View>

                {/* Categories */}
                <View style={styles.categoriesContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
                        {categories.map((cat) => {
                            const isActive = selectedCategory === cat;
                            return (
                                <View key={cat} style={styles.categoryWrap}>
                                    <TouchableOpacity
                                        style={[
                                            styles.categoryCircle,
                                            isActive && styles.categoryCircleActive
                                        ]}
                                        onPress={() => handleCategorySelect(cat)}
                                        activeOpacity={0.8}
                                    >
                                        {getCategoryIcon(cat, isActive ? theme.colors.white : theme.colors.primary, 24)}
                                    </TouchableOpacity>
                                    <Text style={[
                                        styles.categoryText,
                                        isActive && styles.categoryTextActive
                                    ]} numberOfLines={2}>
                                        {cat}
                                    </Text>
                                </View>
                            );
                        })}
                    </ScrollView>
                </View>

                {/* Special For You Section */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Special For You</Text>
                    <TouchableOpacity>
                        <Text style={styles.seeAllText}>See all</Text>
                    </TouchableOpacity>
                </View>

                <FlatList
                    data={filteredProductos}
                    keyExtractor={(item) => item.id_producto.toString()}
                    renderItem={renderProduct}
                    numColumns={2}
                    columnWrapperStyle={styles.row}
                    contentContainerStyle={styles.list}
                    scrollEnabled={false} // List inside ScrollView
                    refreshControl={
                        <RefreshControl refreshing={isLoading} onRefresh={loadProducts} tintColor={theme.colors.primary} />
                    }
                    ListEmptyComponent={() => (
                        !isLoading && (
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>No hemos encontrado productos.</Text>
                            </View>
                        )
                    )}
                />

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FCFCFC', // Fondo súper claro
    },
    scrollContent: {
        paddingBottom: 110, // Para la navbar animada
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
        marginHorizontal: 20,
        marginTop: 10,
        marginBottom: 20,
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 52,
        ...theme.shadows.soft,
        shadowOpacity: 0.03, // Aún más sutil
    },
    searchIcon: {
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        height: '100%',
        fontSize: 15,
        color: theme.colors.text,
        fontWeight: '500',
    },

    // Banner
    bannerContainer: {
        backgroundColor: theme.colors.surface,
        marginHorizontal: 20,
        borderRadius: 24,
        padding: 24,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
        overflow: 'hidden',
    },
    bannerTextContent: {
        flex: 1,
        zIndex: 2,
    },
    bannerTitle: {
        fontSize: 22,
        fontWeight: '900',
        color: theme.colors.primary,
        lineHeight: 28,
        marginBottom: 8,
    },
    bannerSubtitle: {
        fontSize: 16,
        color: theme.colors.text,
        marginBottom: 16,
    },
    bannerBtn: {
        backgroundColor: theme.colors.primary,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
    },
    bannerBtnText: {
        color: theme.colors.white,
        fontWeight: '700',
        fontSize: 12,
    },
    bannerImagePlaceholder: {
        width: 120,
        height: 120,
        position: 'absolute',
        right: 0,
        bottom: -10,
        opacity: 0.9,
    },
    bannerImage: {
        width: '100%',
        height: '100%',
        transform: [{ scaleX: -1 }], // Flip horizontally so skater faces text
    },

    // Categories Widget
    categoriesContainer: {
        marginBottom: 30,
    },
    categoryWrap: {
        alignItems: 'center',
        marginRight: 24,
        width: 60,
    },
    categoryCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: theme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    categoryCircleActive: {
        backgroundColor: theme.colors.primary,
        ...theme.shadows.soft,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.textMuted,
        textAlign: 'center',
    },
    categoryTextActive: {
        color: theme.colors.primary,
        fontWeight: '800',
    },

    // Section Header
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '900',
        color: theme.colors.primary,
    },
    seeAllText: {
        fontSize: 13,
        fontWeight: '700',
        color: theme.colors.textMuted,
    },

    // Product List
    list: {
        paddingHorizontal: 12,
    },
    row: {
        justifyContent: 'space-between',
        paddingHorizontal: 8,
    },
    card: {
        width: '48%',
        backgroundColor: theme.colors.white,
        borderRadius: 24,
        marginBottom: 20,
        padding: 8,
        ...theme.shadows.soft,
        shadowOpacity: 0.05,
    },
    imageContainer: {
        width: '100%',
        height: 140,
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        padding: 10,
        marginBottom: 12,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    noImage: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noImageText: {
        color: theme.colors.textMuted,
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    infoContainer: {
        paddingHorizontal: 6,
        paddingBottom: 20, // Leave space for floating button
    },
    title: {
        fontSize: 15,
        fontWeight: '800',
        color: theme.colors.text,
        marginBottom: 4,
    },
    priceRow: {
        flexDirection: 'column',
    },
    price: {
        fontSize: 14,
        fontWeight: '900',
        color: theme.colors.textMuted,
        marginBottom: 6,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    colorDots: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 4,
    },
    floatingAddBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: theme.colors.primary,
        width: 44,
        height: 44,
        borderTopLeftRadius: 20,
        borderBottomRightRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },

    emptyContainer: {
        padding: 60,
        alignItems: 'center',
    },
    emptyText: {
        color: theme.colors.textMuted,
        fontSize: 15,
        fontWeight: '600',
        textAlign: 'center',
    }
});
