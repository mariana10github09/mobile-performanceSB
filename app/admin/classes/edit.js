import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../src/components/ui/Button';
import { Input } from '../../../src/components/ui/Input';
import { theme } from '../../../src/constants/theme';
import { useToast } from '../../../src/context/ToastContext';
import api from '../../../src/services/api';

export default function AdminClassEditScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [claseOriginal, setClaseOriginal] = useState(null);

    const [cupoMaximo, setCupoMaximo] = useState('');
    const [estado, setEstado] = useState('');
    const [descripcion, setDescripcion] = useState('');

    const toast = useToast();

    useEffect(() => { loadClass(); }, []);

    const loadClass = async () => {
        try {
            const res = await api.get(`/clases/${id}`);
            const c = res.data;
            setClaseOriginal(c);
            setCupoMaximo(c.cupo_maximo ? c.cupo_maximo.toString() : '');
            setEstado(c.estado || 'Disponible');
            setDescripcion(c.descripcion || '');
        } catch (err) {
            console.error(err);
            toast.error('Error', 'No se pudo cargar la clase');
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const payload = {
                ...claseOriginal,
                cupo_maximo: parseInt(cupoMaximo, 10),
                estado,
                descripcion
            };
            await api.put(`/clases/${id}`, payload);
            toast.success('¡Clase actualizada!', 'Los cambios fueron guardados correctamente.');
            setTimeout(() => router.back(), 1500);
        } catch (err) {
            console.error(err);
            toast.error('Error', 'No se pudo actualizar la clase');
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
                <Text style={styles.title}>Editar Clase</Text>
                <Text style={styles.subtitle}>{claseOriginal?.nombre_nivel || 'Nivel'} - {claseOriginal?.dia_semana}</Text>

                <View style={styles.form}>
                    <Input
                        label="Cupo Máximo"
                        value={cupoMaximo}
                        onChangeText={setCupoMaximo}
                        keyboardType="numeric"
                    />
                    <Input
                        label="Estado (Disponible, Llena, Cancelada)"
                        value={estado}
                        onChangeText={setEstado}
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
        fontWeight: '600'
    },
    form: {
        backgroundColor: theme.colors.white,
        padding: theme.spacing.lg,
        borderRadius: theme.borderRadius.lg,
        borderWidth: 1,
        borderColor: theme.colors.border,
    }
});
