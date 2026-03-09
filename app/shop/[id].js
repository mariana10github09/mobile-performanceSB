import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Heart, Share2, Star } from 'lucide-react-native';
import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../src/constants/theme';
import { CartContext } from '../../src/context/CartContext';
import { useToast } from '../../src/context/ToastContext';
import api from '../../src/services/api';

const API_SERVER = 'http://192.168.20.175:3000';
const { height } = Dimensions.get('window');

// Tabs Name for visual fidelity to Figma
const TABS = ['Description', 'Specifications', 'Reviews'];

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedVariante, setSelectedVariante] = useState(null);
    const [cantidad, setCantidad] = useState(1);
    const [activeTab, setActiveTab] = useState('Description');
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const { addToCart, cartCount } = useContext(CartContext);
    const router = useRouter();

    useEffect(() => {
        loadProduct();
    }, [id]);

    const toast = useToast();

    const loadProduct = async () => {
        try {
            const res = await api.get(`/productos/${id}`);
            setProduct(res.data);
            if (res.data.variantes && res.data.variantes.length > 0) {
                const conStock = res.data.variantes.find(v => v.stock > 0);
                setSelectedVariante(conStock || res.data.variantes[0]);
            }
        } catch (err) {
            console.error(err);
            toast.error('Error', 'No se pudo cargar el producto');
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleAddCantidad = () => {
        if (selectedVariante && cantidad < selectedVariante.stock) {
            setCantidad(c => c + 1);
        }
    };

    const handleSubCantidad = () => {
        if (cantidad > 1) {
            setCantidad(c => c - 1);
        }
    };

    const handleAddToCart = async () => {
        if (!selectedVariante) {
            toast.warning('Aviso', 'Selecciona una variante (talla/color)');
            return;
        }
        if (selectedVariante.stock < 1) {
            toast.warning('Sin stock', 'Esta variante no tiene stock disponible');
            return;
        }

        let imageUrl = null;
        if (product.imagenes && product.imagenes.length > 0) {
            imageUrl = product.imagenes[0].url_imagen;
            if (imageUrl && !imageUrl.startsWith('http')) imageUrl = `${API_SERVER}${imageUrl}`;
        }

        let colorLabel = selectedVariante.nombre_color;
        if (colorLabel && colorLabel.startsWith('#')) {
            colorLabel = 'Personalizado'; // o simplemente se ignora y no se envía si no se quiere ver en cart
        }

        const item = {
            id_producto: product.id_producto,
            id_variante: selectedVariante.id_variante,
            nombre: product.nombre_producto,
            precio: Number(product.precio),
            cantidad: cantidad,
            stockMaximo: selectedVariante.stock,
            imagen: imageUrl,
            talla: selectedVariante.nombre_talla,
            color: colorLabel
        };

        const added = await addToCart(item);

        if (added) {
            router.push('/shop/cart');
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    if (!product) return null;

    let imageUrl = null;
    if (product.imagenes && product.imagenes.length > 0) {
        imageUrl = product.imagenes[0].url_imagen;
        if (imageUrl && !imageUrl.startsWith('http')) imageUrl = `${API_SERVER}${imageUrl}`;
    }

    const handleScroll = (event) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        const roundIndex = Math.round(index);
        setActiveImageIndex(roundIndex);
    };

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
                {/* Immersive Image Section */}
                <View style={styles.imageContainer}>
                    <View style={styles.headerButtons}>
                        <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
                            <ArrowLeft size={20} color={theme.colors.primary} strokeWidth={2.5} />
                        </TouchableOpacity>

                        <View style={{ flexDirection: 'row' }}>
                            <TouchableOpacity style={[styles.headerBtn, { marginRight: 10 }]}>
                                <Share2 size={20} color={theme.colors.textMuted} strokeWidth={2.5} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.headerBtn}>
                                <Heart size={20} color={theme.colors.textMuted} strokeWidth={2.5} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {product.imagenes && product.imagenes.length > 0 ? (
                        <ScrollView
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            onScroll={handleScroll}
                            scrollEventThrottle={16}
                            style={{ width: '100%' }}
                        >
                            {product.imagenes.map((img, index) => {
                                let uri = img.url_imagen;
                                if (uri && !uri.startsWith('http')) uri = `${API_SERVER}${uri}`;
                                return (
                                    <View key={index} style={{ width: Dimensions.get('window').width, height: '100%', justifyContent: 'center', alignItems: 'center' }}>
                                        <Image source={{ uri }} style={styles.image} resizeMode="contain" />
                                    </View>
                                );
                            })}
                        </ScrollView>
                    ) : (
                        <View style={styles.noImage}><Text style={styles.noImageText}>Sin imagen</Text></View>
                    )}

                    {/* Pagination Dots dinámicos */}
                    {product.imagenes && product.imagenes.length > 1 && (
                        <View style={styles.paginationDots}>
                            {product.imagenes.map((_, idx) => (
                                <View key={idx} style={[styles.dot, activeImageIndex === idx && styles.dotActive]} />
                            ))}
                        </View>
                    )}
                </View>

                <View style={styles.infoContainer}>
                    {/* Title and Rating Line */}
                    <Text style={styles.title}>{product.nombre_producto}</Text>

                    <Text style={styles.price}>${Number(product.precio).toLocaleString('es-CO')}</Text>

                    <View style={styles.ratingRow}>
                        <View style={styles.starsWrapper}>
                            <Star size={16} fill={theme.colors.primary} color={theme.colors.primary} />
                            <Text style={styles.ratingText}><Text style={{ fontWeight: '900' }}>4.8</Text> (320 Review)</Text>
                        </View>
                        <Text style={styles.sellerText}>Seller: Skate Shop SB</Text>
                    </View>

                    {/* Real Variants Selector */}
                    {product.variantes && product.variantes.length > 0 && (
                        <View style={styles.variantsBox}>
                            <Text style={styles.sectionLabel}>Opciones Disponibles</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.variantsRow}>
                                {product.variantes.map((v) => {
                                    const isSelected = selectedVariante?.id_variante === v.id_variante;

                                    let cHex = v.color_hex;
                                    let cName = v.nombre_color;
                                    if (cName && cName.includes('#')) {
                                        cHex = cName;
                                        cName = ''; // No mostrar texto feo "#"
                                    }

                                    return (
                                        <TouchableOpacity
                                            key={v.id_variante}
                                            style={[
                                                styles.variantRealChip,
                                                isSelected && styles.variantRealChipActive,
                                                v.stock === 0 && styles.variantChipDisabled
                                            ]}
                                            onPress={() => {
                                                if (v.stock > 0) {
                                                    setSelectedVariante(v);
                                                    setCantidad(1);
                                                }
                                            }}
                                            activeOpacity={0.7}
                                        >
                                            {cHex && (
                                                <View style={[styles.realColorDot, { backgroundColor: cHex }]} />
                                            )}
                                            <Text style={[
                                                styles.variantRealText,
                                                isSelected && styles.variantRealTextActive
                                            ]}>
                                                {v.nombre_talla} {cName ? `- ${cName}` : ''}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        </View>
                    )}

                    {/* Visual Tabs Row */}
                    <View style={styles.tabsRow}>
                        {TABS.map((tab) => {
                            const isActive = activeTab === tab;
                            return (
                                <TouchableOpacity
                                    key={tab}
                                    style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                                    onPress={() => setActiveTab(tab)}
                                >
                                    <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    <Text style={styles.description}>
                        {product.descripcion || 'Lorem ipsum dolor sit amet consectetur. Placerat in semper vitae a. Blandit amet purus eget sed vitae morbi tellus. Integer ornare. Purus risus urna sed fermentum. Neque dolor tempus egestas nunc volutpat ullamcorper aliquam velit.'}
                    </Text>

                </View>
            </ScrollView>

            {/* Bottom Actions Bar - Dark Floating Container */}
            <View style={styles.floatingBottomBar}>
                {/* Qty Selector inside dark container */}
                <View style={styles.darkQtySelector}>
                    <TouchableOpacity style={styles.darkQtyBtn} onPress={handleSubCantidad}>
                        <Text style={styles.darkQtyBtnText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.darkQtyValue}>{cantidad}</Text>
                    <TouchableOpacity style={styles.darkQtyBtn} onPress={handleAddCantidad}>
                        <Text style={styles.darkQtyBtnText}>+</Text>
                    </TouchableOpacity>
                </View>

                {/* Add To Cart BTN */}
                <TouchableOpacity style={styles.floatingAddToCartBtn} onPress={handleAddToCart}>
                    <Text style={styles.floatingAddToCartText}>Add to Cart</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.white,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
    },
    imageContainer: {
        width: '100%',
        height: height * 0.45,
        backgroundColor: '#FAFAFB', // Sutil gris claro como en Figma
        position: 'relative',
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        paddingTop: 50,
        alignItems: 'center',
        justifyContent: 'center',
    },
    image: {
        width: '85%',
        height: '85%',
    },
    noImage: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noImageText: {
        color: theme.colors.textMuted,
        fontWeight: '900',
        textTransform: 'uppercase',
        fontSize: 12,
    },
    headerButtons: {
        position: 'absolute',
        top: 60,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        zIndex: 10,
    },
    headerBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.soft,
        shadowOpacity: 0.1,
    },
    paginationDots: {
        position: 'absolute',
        bottom: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        width: '100%',
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: theme.colors.border,
        marginHorizontal: 3,
    },
    dotActive: {
        width: 16,
        backgroundColor: theme.colors.primary,
    },
    infoContainer: {
        paddingHorizontal: 24,
        paddingTop: 24,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: theme.colors.text,
        marginBottom: 8,
    },
    price: {
        fontSize: 22,
        fontWeight: '900',
        color: theme.colors.text,
        marginBottom: 12,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    starsWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        fontSize: 14,
        color: theme.colors.textMuted,
        marginLeft: 6,
    },
    sellerText: {
        fontSize: 14,
        color: theme.colors.textMuted,
        fontWeight: '500',
    },
    sectionLabel: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.text,
        marginBottom: 14,
    },
    variantsBox: {
        marginBottom: 24,
    },
    variantsRow: {
        flexDirection: 'row',
    },
    variantRealChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: theme.colors.border,
        marginRight: 10,
        backgroundColor: theme.colors.white,
    },
    variantRealChipActive: {
        borderColor: theme.colors.primary,
        backgroundColor: theme.colors.primary,
        ...theme.shadows.medium,
    },
    realColorDot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        marginRight: 8,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.1)',
    },
    variantRealText: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.text,
    },
    variantRealTextActive: {
        color: theme.colors.white,
    },
    variantChipDisabled: {
        opacity: 0.2,
    },

    // Tabs
    tabsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    tabBtn: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
    },
    tabBtnActive: {
        backgroundColor: theme.colors.primary, // Simula el botón naranja
    },
    tabText: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.textMuted,
    },
    tabTextActive: {
        color: theme.colors.white,
    },

    description: {
        ...theme.typography.body,
        fontSize: 15,
        lineHeight: 24,
        color: theme.colors.textMuted,
        fontWeight: '500',
    },

    // Floating Bottom Bar - Dribbble Style
    floatingBottomBar: {
        position: 'absolute',
        bottom: 24,
        left: 24,
        right: 24,
        backgroundColor: theme.colors.primary, // Fondo negro/azul oscuro
        borderRadius: 40,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
        ...theme.shadows.heavy,
        shadowColor: theme.colors.primary,
        shadowOpacity: 0.3,
    },
    darkQtySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: 30,
        paddingHorizontal: 8,
        paddingVertical: 6,
        marginRight: 12,
        marginLeft: 4,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    darkQtyBtn: {
        width: 30,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    darkQtyBtnText: {
        color: theme.colors.white,
        fontSize: 18,
        fontWeight: '600',
    },
    darkQtyValue: {
        color: theme.colors.white,
        fontSize: 16,
        fontWeight: '900',
        marginHorizontal: 12,
    },
    floatingAddToCartBtn: {
        flex: 1,
        backgroundColor: theme.colors.primaryLight, // As the accent "orange" button
        height: 54,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    floatingAddToCartText: {
        color: theme.colors.primary,
        fontSize: 16,
        fontWeight: '800',
    }
});
