import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../src/components/ui/Button';
import { Input } from '../../../src/components/ui/Input';
import { theme } from '../../../src/constants/theme';
import { useToast } from '../../../src/context/ToastContext';
import api from '../../../src/services/api';

export default function AdminUserEditScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [nombre, setNombre] = useState('');
    const [telefono, setTelefono] = useState('');
    const [email, setEmail] = useState('');

    const toast = useToast();

    useEffect(() => { loadUser(); }, []);

    const loadUser = async () => {
        try {
            const res = await api.get(`/usuarios/${id}`);
            const user = res.data;
            setNombre(user.nombre_completo || '');
            setTelefono(user.telefono_usuario || '');
            setEmail(user.email || '');
        } catch (err) {
            console.error(err);
            toast.error('Error', 'No se pudo cargar el usuario');
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!nombre) {
            toast.warning('Campo requerido', 'El nombre es obligatorio');
            return;
        }

        setSaving(true);
        try {
            await api.put(`/usuarios/${id}`, {
                nombre_completo: nombre,
                telefono_usuario: telefono,
            });

            toast.success('¡Usuario actualizado!', 'Los datos fueron guardados correctamente.');
            setTimeout(() => router.back(), 1500);
        } catch (err) {
            console.error(err);
            toast.error('Error', 'No se pudo actualizar el usuario');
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
                <Text style={styles.title}>Editar Usuario</Text>
                <Text style={styles.subtitle}>No puedes modificar correos, roles desde la app móvil o eliminar usuarios (solo Web).</Text>

                <View style={styles.form}>
                    <Input
                        label="Nombre Completo"
                        value={nombre}
                        onChangeText={setNombre}
                    />
                    <Input
                        label="Teléfono"
                        value={telefono}
                        onChangeText={setTelefono}
                        keyboardType="phone-pad"
                    />
                    <Input
                        label="Correo Electrónico (Solo Lectura)"
                        value={email}
                        onChangeText={() => { }}
                        editable={false}
                        style={{ opacity: 0.6 }}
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
        marginBottom: 8,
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
