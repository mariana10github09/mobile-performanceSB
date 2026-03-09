import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../src/components/ui/Button';
import { Input } from '../../../src/components/ui/Input';
import { theme } from '../../../src/constants/theme';
import { useToast } from '../../../src/context/ToastContext';
import api from '../../../src/services/api';

export default function AdminProductEditScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [productoOriginal, setProductoOriginal] = useState(null);

    const [nombre, setNombre] = useState('');
    const [precio, setPrecio] = useState('');
    const [descripcion, setDescripcion] = useState('');

    const toast = useToast();

    useEffect(() => { loadProduct(); }, []);

    const loadProduct = async () => {
        try {
            const res = await api.get(`/productos/${id}`);
            const p = res.data;
            setProductoOriginal(p);
            setNombre(p.nombre_producto || '');
            setPrecio(p.precio ? p.precio.toString() : '');
            setDescripcion(p.descripcion || '');
        } catch (err) {
            console.error(err);
            toast.error('Error', 'No se pudo cargar el producto');
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!nombre || !precio) {
            toast.warning('Campos requeridos', 'Nombre y Precio son requeridos.');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                ...productoOriginal,
                nombre_producto: nombre,
                precio: parseFloat(precio),
                descripcion: descripcion,
                variantes: productoOriginal.variantes || [],
                nuevasImagenes: [],
                imagenesAEliminar: []
            };
            await api.put(`/productos/${id}`, payload);
            toast.success('¡Producto actualizado!', 'Los cambios fueron guardados correctamente.');
            setTimeout(() => router.back(), 1500);
        } catch (err) {
            console.error(err);
            toast.error('Error', 'No se pudo actualizar el producto');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.title}>Editar Producto</Text>
                <Text style={styles.subtitle}>Puedes modificar datos básicos. Para gestionar variantes y fotos exhaustivamente, utiliza el sistema Web.</Text>

                <View style={styles.form}>
                    <Input
                        label="Nombre del Producto"
                        value={nombre}
                        onChangeText={setNombre}
                    />
                    <Input
                        label="Precio ($ COP)"
                        value={precio}
                        onChangeText={setPrecio}
                        keyboardType="numeric"
                    />
                    <Input
                        label="Descripción"
                        value={descripcion}
                        onChangeText={setDescripcion}
                    />

                    <Button
                        title="Guardar Cambios"
                        onPress={handleSave}
                        isLoading={saving}
                        style={{ marginTop: 20 }}
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    content: {
        padding: theme.spacing.lg,
    },
    title: {
        ...theme.typography.heading,
        fontSize: 24,
        marginBottom: 4,
    },
    subtitle: {
        ...theme.typography.body,
        color: theme.colors.textMuted,
        marginBottom: theme.spacing.xl,
        lineHeight: 20,
    },
    form: {
        backgroundColor: theme.colors.white,
        padding: theme.spacing.lg,
        borderRadius: theme.borderRadius.lg,
        borderWidth: 1,
        borderColor: theme.colors.border,
    }
});
