import { useNavigation, useRouter } from 'expo-router';
import { ArrowLeft, Trash2 } from 'lucide-react-native';
import { useContext, useLayoutEffect, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/ui/Button';
import { theme } from '../../src/constants/theme';
import { CartContext } from '../../src/context/CartContext';
import { useToast } from '../../src/context/ToastContext';

export default function CartScreen() {
    const { cartItems, updateQuantity, removeFromCart, cartTotal } = useContext(CartContext);
    const router = useRouter();
    const navigation = useNavigation();

    const [discountCode, setDiscountCode] = useState('');

    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    const toast = useToast();

    const handleCheckout = () => {
        if (cartItems.length === 0) {
            toast.warning('Carrito vacío', 'Agrega algunos productos antes de pagar.');
            return;
        }
        router.push('/shop/checkout');
    };

    const handleApplyDiscount = () => {
        if (!discountCode) return;
        toast.info('Código recibido', `Se aplicaría el código ${discountCode} (Demostración)`);
    };

    const renderItem = ({ item }) => (
        <View style={styles.cartItem}>
            <View style={styles.imageContainer}>
                {item.imagen ? (
                    <Image source={{ uri: item.imagen }} style={styles.image} resizeMode="contain" />
                ) : (
                    <View style={styles.noImage} />
                )}
            </View>

            <View style={styles.itemInfo}>
                <View style={styles.itemHeaderRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.itemName} numberOfLines={1}>{item.nombre}</Text>
                        <Text style={styles.itemCategoryText}>
                            {item.talla} {item.color && !item.color.includes('#') && item.color !== 'Personalizado' ? `- ${item.color}` : ''}
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.delBtn} onPress={() => removeFromCart(item.id_variante)}>
                        <Trash2 size={18} color="#EF4444" strokeWidth={2.5} />
                    </TouchableOpacity>
                </View>

                <View style={styles.itemBottomRow}>
                    <Text style={styles.itemPrice}>${item.precio.toLocaleString('es-CO')}</Text>

                    <View style={styles.qtySelector}>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id_variante, item.cantidad - 1)}>
                            <Text style={styles.qtyBtnText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.qtyValue}>{item.cantidad}</Text>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id_variante, item.cantidad + 1)}>
                            <Text style={styles.qtyBtnText}>+</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>

            <View style={styles.customHeader}>
                <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                    <ArrowLeft size={20} color={theme.colors.primary} strokeWidth={2.5} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Cart</Text>
                <View style={{ width: 40 }} /> {/* Spacer for centering */}
            </View>

            {cartItems.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyTitle}>Tu carrito está vacío</Text>
                    <Text style={styles.emptyText}>Explora nuestra tienda y encuentra la mejor calidad en artículos de skateboarding.</Text>
                    <Button
                        title="Ir a la tienda"
                        style={styles.emptyBtn}
                        onPress={() => router.back()}
                    />
                </View>
            ) : (
                <>
                    <FlatList
                        data={cartItems}
                        keyExtractor={i => i.id_variante.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                    />

                    <View style={styles.bottomSheet}>

                        {/* Discount Code Input - Dribbble mockup style */}
                        <View style={styles.discountContainer}>
                            <TextInput
                                style={styles.discountInput}
                                placeholder="Enter Discount Code"
                                placeholderTextColor={theme.colors.textMuted}
                                value={discountCode}
                                onChangeText={setDiscountCode}
                            />
                            <TouchableOpacity onPress={handleApplyDiscount}>
                                <Text style={styles.applyBtnText}>Apply</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal</Text>
                            <Text style={styles.summaryValue}>${cartTotal.toLocaleString('es-CO')}</Text>
                        </View>

                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabelTotal}>Total</Text>
                            <Text style={styles.summaryValueTotal}>${cartTotal.toLocaleString('es-CO')}</Text>
                        </View>

                        <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
                            <Text style={styles.checkoutBtnText}>Checkout</Text>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAFAFB', // Ligero gris claro igual a perfil
    },
    customHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: '#FAFAFB',
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.soft,
        shadowOpacity: 0.1,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.primary,
        letterSpacing: -0.5,
    },
    list: {
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 220,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
        backgroundColor: '#FAFAFB',
    },
    emptyTitle: {
        ...theme.typography.title,
        fontSize: 26,
        color: theme.colors.primary,
        marginBottom: 16,
        textAlign: 'center',
    },
    emptyText: {
        ...theme.typography.body,
        textAlign: 'center',
        color: theme.colors.textMuted,
        lineHeight: 26,
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 32,
    },
    emptyBtn: {
        width: 220,
        height: 56,
        borderRadius: 30,
    },
    cartItem: {
        flexDirection: 'row',
        backgroundColor: theme.colors.white,
        borderRadius: 24,
        padding: 12,
        marginBottom: 16,
        ...theme.shadows.soft,
        shadowOpacity: 0.05,
    },
    imageContainer: {
        width: 90,
        height: 90,
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        overflow: 'hidden',
        marginRight: 16,
        padding: 8,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    noImage: {
        flex: 1,
        backgroundColor: theme.colors.surface,
    },
    itemInfo: {
        flex: 1,
        justifyContent: 'space-between',
        paddingVertical: 4,
    },
    itemHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    itemName: {
        fontSize: 16,
        fontWeight: '800',
        color: theme.colors.text,
        marginBottom: 4,
    },
    itemCategoryText: {
        fontSize: 13,
        color: theme.colors.textMuted,
        fontWeight: '600',
    },
    delBtn: {
        padding: 4,
    },
    itemBottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    itemPrice: {
        fontSize: 18,
        fontWeight: '900',
        color: theme.colors.text,
    },
    qtySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        borderRadius: 30,
        paddingHorizontal: 4,
        paddingVertical: 4,
    },
    qtyBtn: {
        width: 26,
        height: 26,
        borderRadius: 13,
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyBtnText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    qtyValue: {
        paddingHorizontal: 8,
        fontWeight: '900',
        fontSize: 14,
        color: theme.colors.text,
    },
    bottomSheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.colors.white,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 40,
        borderTopLeftRadius: 36,
        borderTopRightRadius: 36,
        ...theme.shadows.heavy,
        shadowColor: theme.colors.primary,
        shadowOpacity: 0.1,
    },
    discountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FAFAFB',
        borderRadius: 30,
        paddingRight: 20,
        paddingLeft: 20,
        height: 56,
        marginBottom: 24,
    },
    discountInput: {
        flex: 1,
        height: '100%',
        fontSize: 15,
        fontWeight: '600',
        color: theme.colors.text,
    },
    applyBtnText: {
        fontSize: 15,
        fontWeight: '800',
        color: theme.colors.primary, // Como el acento naranja de tu referencia
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    summaryLabel: {
        fontSize: 16,
        color: theme.colors.textMuted,
        fontWeight: '600',
    },
    summaryValue: {
        fontSize: 18,
        fontWeight: '900',
        color: theme.colors.text,
    },
    summaryLabelTotal: {
        fontSize: 18,
        fontWeight: '600',
        color: theme.colors.text,
    },
    summaryValueTotal: {
        fontSize: 22,
        fontWeight: '900',
        color: theme.colors.primary,
    },
    checkoutBtn: {
        backgroundColor: theme.colors.primary, // El "Orange" original convertido a primario
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        ...theme.shadows.soft,
    },
    checkoutBtnText: {
        color: theme.colors.white,
        fontSize: 18,
        fontWeight: '800',
    }
});
