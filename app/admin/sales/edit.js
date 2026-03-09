import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../src/components/ui/Button';
import { Input } from '../../../src/components/ui/Input';
import { theme } from '../../../src/constants/theme';
import { useToast } from '../../../src/context/ToastContext';
import api from '../../../src/services/api';

export default function AdminSaleEditScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [ventaOriginal, setVentaOriginal] = useState(null);

    const [estado, setEstado] = useState('');

    const toast = useToast();

    useEffect(() => { loadSale(); }, []);

    const loadSale = async () => {
        try {
            const res = await api.get(`/ventas/${id}`);
            const v = res.data;
            setVentaOriginal(v);
            setEstado(v.estado || 'Pendiente');
        } catch (err) {
            console.error(err);
            toast.error('Error', 'No se pudo cargar la venta');
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.put(`/ventas/${id}/status`, { estado });
            toast.success('¡Estado actualizado!', 'El estado de la venta fue actualizado correctamente.');
            setTimeout(() => router.back(), 1500);
        } catch (err) {
            console.error(err);
            toast.error('Error', 'No se pudo actualizar la venta');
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
                <Text style={styles.title}>Estado de Orden #{id}</Text>
                <Text style={styles.subtitle}>Puedes cambiar el estado: Pendiente, Procesando, Enviada, Entregada, Cancelada.</Text>

                <View style={styles.form}>
                    <Text style={styles.labelValue}>Cliente: <Text style={styles.val}>{ventaOriginal?.nombre_cliente}</Text></Text>
                    <Text style={styles.labelValue}>Total: <Text style={styles.val}>${Number(ventaOriginal?.total).toLocaleString('es-CO')}</Text></Text>

                    <View style={{ height: 20 }} />

                    <Input
                        label="Estado de la Venta"
                        value={estado}
                        onChangeText={setEstado}
                        autoCapitalize="words"
                    />

                    <Button
                        title="Guardar Estado"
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
    },
    labelValue: {
        fontSize: 16,
        color: theme.colors.textMuted,
        marginBottom: 8,
    },
    val: {
        color: theme.colors.text,
        fontWeight: 'bold',
    }
});
