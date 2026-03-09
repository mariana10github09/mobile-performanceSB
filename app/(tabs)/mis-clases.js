import { useRouter } from 'expo-router';
import { BookOpen, ChevronRight, Clock, MapPin, Users } from 'lucide-react-native';
import { useContext, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../src/constants/theme';
import { AuthContext } from '../../src/context/AuthContext';
import api from '../../src/services/api';

export default function MisClasesScreen() {
    const [clases, setClases] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { user, primaryRole } = useContext(AuthContext);
    const router = useRouter();

    const loadClases = async () => {
        // Esperar a que AuthContext haya terminado de cargar la sesión
        if (!user || !primaryRole) return;

        try {
            setIsLoading(true);

            let res;
            if (primaryRole === 'instructor') {
                res = await api.get(`/clases/instructor-detalladas/${user.id_usuario}`);
            } else {
                // Para estudiantes/clientes, mostrar sus matrículas activas
                res = await api.get('/matriculas/mis-matriculas');
            }

            setClases(res.data);
        } catch (err) {
            console.error("Error cargando clases:", err?.response?.data || err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        // Solo ejecutar cuando user y primaryRole ya estén disponibles
        if (user && primaryRole) {
            loadClases();
        }
    }, [user, primaryRole]);

    const renderItem = ({ item }) => {
        const isInstructor = primaryRole === 'instructor';

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.7}
                onPress={() => router.push(`/classes/${item.id_clase}`)}
            >
                <View style={styles.iconContainer}>
                    <BookOpen color={theme.colors.primary} size={30} strokeWidth={2.5} />
                </View>

                <View style={styles.infoContainer}>
                    <View style={styles.headerRow}>
                        <Text style={styles.level}>{item.nombre_nivel || 'SABATINO'}</Text>
                        <View style={[styles.statusBadge, item.estado === 'Llena' ? styles.statusBadgeFull : null]}>
                            <Text style={[styles.statusText, item.estado === 'Llena' ? styles.statusTextFull : null]}>
                                {item.estado}
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.title} numberOfLines={1}>
                        Clase: {item.dia_semana || 'Sesión Pro'}
                        {item.fecha_clase && ` - ${item.fecha_clase}`}
                    </Text>

                    <View style={styles.metaRow}>
                        <Clock size={16} color={theme.colors.textMuted} strokeWidth={2.5} />
                        <Text style={styles.metaText}>
                            {item.hora_inicio ? item.hora_inicio.substring(0, 5) : '08:00'} - {item.hora_fin ? item.hora_fin.substring(0, 5) : '10:00'} HS
                        </Text>
                    </View>

                    <View style={styles.metaRow}>
                        <MapPin size={16} color={theme.colors.textMuted} strokeWidth={2.5} />
                        <Text style={styles.metaText} numberOfLines={1}>{item.nombre_sede || 'Parque San Antonio'}</Text>
                    </View>

                    {isInstructor && (
                        <View style={[styles.metaRow, { marginTop: 4 }]}>
                            <Users size={16} color={theme.colors.secondary} strokeWidth={2.5} />
                            <Text style={[styles.metaText, { color: theme.colors.secondary, fontWeight: '800' }]}>
                                {item.inscritos_actuales !== undefined ? item.inscritos_actuales : (item.estudiantes ? item.estudiantes.length : 0)} / {item.cupo_maximo || 15} Inscritos
                            </Text>
                        </View>
                    )}

                    {!isInstructor && item.nombre_plan && (
                        <View style={styles.studentFooter}>
                            <View style={styles.planBadge}>
                                <Text style={styles.planBadgeText}>Plan: {item.nombre_plan}</Text>
                            </View>
                            <View style={[styles.statusBadge, { backgroundColor: (item.clases_restantes === null || item.clases_restantes > 0) ? theme.colors.service3 : theme.colors.service2 }]}>
                                <Text style={[styles.statusText, { color: (item.clases_restantes === null || item.clases_restantes > 0) ? theme.colors.success : theme.colors.warning }]}>
                                    {item.clases_restantes !== null ? `${item.clases_restantes} restantes` : 'Ilimitado'}
                                </Text>
                            </View>
                        </View>
                    )}
                </View>

                <View style={styles.chevronContainer}>
                    <ChevronRight size={24} color={theme.colors.border} strokeWidth={2.5} />
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={{ height: 10 }} />

            <FlatList
                data={clases}
                keyExtractor={(item) => item.id_matricula ? `mat-${item.id_matricula}` : `cls-${item.id_clase}`}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={isLoading} onRefresh={loadClases} tintColor={theme.colors.primary} />
                }
                ListEmptyComponent={() => (
                    !isLoading && (
                        <View style={styles.emptyContainer}>
                            <BookOpen size={48} color={theme.colors.border} />
                            <Text style={styles.emptyText}>
                                {primaryRole === 'instructor'
                                    ? 'No tienes clases asignadas por el momento.'
                                    : 'No hay clases de skate registradas o asignadas a tu cuenta.'}
                            </Text>
                        </View>
                    )
                )}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.white,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 0,
        paddingBottom: 24,
    },
    mainTitle: {
        ...theme.typography.heading,
        fontSize: 34,
        color: theme.colors.primary,
        marginBottom: 4,
    },
    subtitle: {
        ...theme.typography.body,
        fontSize: 16,
        color: theme.colors.textMuted,
        fontWeight: '600',
    },
    list: {
        paddingHorizontal: 20,
        paddingBottom: 110,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: theme.colors.white,
        borderRadius: 20,
        marginBottom: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadows.soft,
    },
    iconContainer: {
        width: 54,
        height: 54,
        backgroundColor: theme.colors.primaryLight,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    infoContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    level: {
        fontSize: 10,
        color: theme.colors.primary,
        fontWeight: '900',
        textTransform: 'uppercase',
        backgroundColor: theme.colors.primaryLight,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusBadge: {
        backgroundColor: '#E8F5E9',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    statusBadgeFull: {
        backgroundColor: '#FFEBEE',
    },
    statusText: {
        fontSize: 10,
        fontWeight: '900',
        color: theme.colors.success,
        textTransform: 'uppercase',
    },
    statusTextFull: {
        color: theme.colors.error,
    },
    title: {
        fontSize: 17,
        fontWeight: '800',
        color: theme.colors.text,
        marginBottom: 10,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    metaText: {
        fontSize: 13,
        color: theme.colors.textMuted,
        marginLeft: 8,
        fontWeight: '500',
    },
    chevronContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    studentFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        gap: 8,
    },
    planBadge: {
        backgroundColor: theme.colors.surface,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    planBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.colors.text,
    },
    emptyContainer: {
        padding: 60,
        alignItems: 'center',
        marginTop: 40,
    },
    emptyText: {
        color: theme.colors.textMuted,
        fontSize: 16,
        marginTop: 20,
        textAlign: 'center',
        fontWeight: '600',
        lineHeight: 24,
    }
});
