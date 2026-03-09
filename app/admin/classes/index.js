import { useRouter } from 'expo-router';
import { BookOpen, Edit3 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../../src/constants/theme';
import api from '../../../src/services/api';

export default function AdminClassesScreen() {
    const [clases, setClases] = useState([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        loadClasses();
    }, []);

    const loadClasses = async () => {
        try {
            setLoading(true);
            const res = await api.get('/clases');
            setClases(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.iconContainer}>
                <BookOpen color={theme.colors.primary} size={24} />
            </View>
            <View style={styles.info}>
                <Text style={styles.title} numberOfLines={1}>{item.nombre_nivel || 'Nivel General'}</Text>
                <Text style={styles.subtitle} numberOfLines={1}>{item.dia_semana || 'Sin día'}</Text>
                <Text style={styles.meta} numberOfLines={1}>Cupo: {item.cupo_maximo} | Estado: {item.estado}</Text>
            </View>
            <TouchableOpacity
                style={styles.editBtn}
                onPress={() => router.push(`/admin/classes/edit?id=${item.id_clase}`)}
            >
                <Edit3 size={20} color={theme.colors.primary} />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Gestión de Clases</Text>
                <Text style={styles.headerSubtitle}>{clases.length} clases activas</Text>
            </View>

            <FlatList
                data={clases}
                keyExtractor={item => item.id_clase.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={loadClasses} tintColor={theme.colors.primary} />
                }
                ListEmptyComponent={() => (
                    !loading && <Text style={styles.empty}>No se encontraron clases.</Text>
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
    headerTitle: {
        ...theme.typography.heading,
        color: theme.colors.white,
        fontSize: 24,
    },
    headerSubtitle: {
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
        fontSize: 11,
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
