import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { user } = useContext(AuthContext) || {};
    const [cartItems, setCartItems] = useState([]);

    // Clave de almacenamiento única por usuario
    const cartStorageKey = user ? `cart_${user.id_usuario}` : 'cart_guest';

    useEffect(() => {
        loadCart();
    }, [user]); // Recargar cada vez que cambie el usuario

    const loadCart = async () => {
        try {
            const stored = await AsyncStorage.getItem(cartStorageKey);
            if (stored) {
                setCartItems(JSON.parse(stored));
            } else {
                setCartItems([]); // Reset if no stored cart for this user
            }
        } catch (err) {
            console.error('Error cargando carrito:', err);
        }
    };

    const saveCart = async (items) => {
        try {
            setCartItems(items);
            await AsyncStorage.setItem(cartStorageKey, JSON.stringify(items));
        } catch (err) {
            console.error('Error guardando carrito:', err);
        }
    };

    // item requiere: id_producto, id_variante, cantidad, precio, nombre, imagen, attrs (color, talla)
    const addToCart = async (item) => {
        const existingIndex = cartItems.findIndex(i => i.id_variante === item.id_variante);

        let newCart = [...cartItems];
        if (existingIndex >= 0) {
            // Validar stock total (asuminos que item trae el stockMaximo)
            const currentQty = newCart[existingIndex].cantidad;
            const newQty = currentQty + item.cantidad;

            if (item.stockMaximo && newQty > item.stockMaximo) {
                Alert.alert('Aviso', `No puedes agregar más de ${item.stockMaximo} unidades de esta variante.`);
                return false;
            }

            newCart[existingIndex].cantidad = newQty;
        } else {
            newCart.push(item);
        }

        await saveCart(newCart);
        return true;
    };

    const removeFromCart = async (id_variante) => {
        const newCart = cartItems.filter(i => i.id_variante !== id_variante);
        await saveCart(newCart);
    };

    const updateQuantity = async (id_variante, cantidad) => {
        if (cantidad <= 0) {
            return removeFromCart(id_variante);
        }

        const newCart = cartItems.map(item => {
            if (item.id_variante === id_variante) {
                if (item.stockMaximo && cantidad > item.stockMaximo) {
                    Alert.alert('Stock Máximo', `Solo hay ${item.stockMaximo} disponibles.`);
                    return item; // no cambia
                }
                return { ...item, cantidad };
            }
            return item;
        });

        await saveCart(newCart);
    };

    const clearCart = async () => {
        await saveCart([]);
    };

    const cartTotal = cartItems.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    const cartCount = cartItems.reduce((count, item) => count + item.cantidad, 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            cartTotal,
            cartCount
        }}>
            {children}
        </CartContext.Provider>
    );
};
