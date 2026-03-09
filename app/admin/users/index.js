import { useRouter } from 'expo-router';
import { Edit3, Search, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../../src/constants/theme';
import api from '../../../src/services/api';

export default function AdminUsersScreen() {
    const [usuarios, setUsuarios] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const res = await api.get('/usuarios');
            setUsuarios(res.data);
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
            setFiltered(usuarios);
        } else {
            const lower = text.toLowerCase();
            setFiltered(usuarios.filter(u =>
                (u.nombre_completo && u.nombre_completo.toLowerCase().includes(lower)) ||
                (u.email && u.email.toLowerCase().includes(lower))
            ));
        }
    };

    const renderItem = ({ item }) => {
        // Transform roles array if necessary
        let userRoles = '';
        if (item.roles && Array.isArray(item.roles)) {
            userRoles = item.roles.map(r => r.nombre_rol || r).join(', ');
        } else if (typeof item.roles === 'string') {
            userRoles = item.roles;
        }

        return (
            <View style={styles.card}>
                <View style={styles.avatar}>
                    <User color={theme.colors.white} />
                </View>
                <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={1}>{item.nombre_completo}</Text>
                    <Text style={styles.email} numberOfLines={1}>{item.email}</Text>
                    <Text style={styles.roles}>{userRoles || 'Sin rol'}</Text>
                </View>
                <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => router.push(`/admin/users/edit?id=${item.id_usuario}`)}
                >
                    <Edit3 size={20} color={theme.colors.primary} />
                </TouchableOpacity>
            </View>
        )
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Gestión de Usuarios</Text>
                <Text style={styles.subtitle}>{usuarios.length} registrados</Text>
            </View>

            <View style={styles.searchContainer}>
                <Search size={20} color={theme.colors.textMuted} style={{ marginRight: 8 }} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Buscar por nombre o correo..."
                    value={search}
                    onChangeText={handleSearch}
                />
            </View>

            <FlatList
                data={filtered}
                keyExtractor={item => item.id_usuario.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={loadUsers} tintColor={theme.colors.primary} />
                }
                ListEmptyComponent={() => (
                    !loading && <Text style={styles.empty}>No se encontraron usuarios.</Text>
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
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 15,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    email: {
        fontSize: 13,
        color: theme.colors.textMuted,
        marginBottom: 4,
    },
    roles: {
        fontSize: 11,
        color: theme.colors.secondary,
        fontWeight: '700',
        textTransform: 'uppercase',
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
