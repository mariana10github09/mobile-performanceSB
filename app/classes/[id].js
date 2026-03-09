import { useLocalSearchParams } from 'expo-router';
import { BookOpen, Clock, MapPin, UserCheck, Users } from 'lucide-react-native';
import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '../../src/constants/theme';
import { AuthContext } from '../../src/context/AuthContext';
import api from '../../src/services/api';

export default function ClassDetailScreen() {
    const { id } = useLocalSearchParams();
    const { primaryRole } = useContext(AuthContext);
    const [clase, setClase] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadClass();
    }, [id]);

    const loadClass = async () => {
        try {
            const res = await api.get(`/clases/${id}`);
            setClase(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    if (!clase) return null;

    return (
        <ScrollView style={styles.container}>
            <View style={styles.headerCover}>
                <View style={styles.coverOverlay} />
                <BookOpen size={64} color="rgba(255,255,255,0.4)" style={styles.coverIcon} />
            </View>

            <View style={styles.content}>
                <View style={styles.titleRow}>
                    <Text style={styles.category}>{clase.nombre_nivel || 'Nivel General'}</Text>
                    <View style={[styles.statusBadge, clase.estado === 'Llena' && styles.statusBadgeFull]}>
                        <Text style={[styles.statusText, clase.estado === 'Llena' && styles.statusTextFull]}>
                            {clase.estado}
                        </Text>
                    </View>
                </View>

                <Text style={styles.title}>Clase de Skate - {clase.dia_semana || 'Semana'}</Text>

                <View style={styles.metaBox}>
                    <View style={styles.metaItem}>
                        <Clock size={20} color={theme.colors.primary} />
                        <View style={styles.metaTextCol}>
                            <Text style={styles.metaLabel}>Horario</Text>
                            <Text style={styles.metaValue}>
                                {clase.hora_inicio ? clase.hora_inicio.substring(0, 5) : '--:--'} a {clase.hora_fin ? clase.hora_fin.substring(0, 5) : '--:--'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.metaItem}>
                        <MapPin size={20} color={theme.colors.primary} />
                        <View style={styles.metaTextCol}>
                            <Text style={styles.metaLabel}>Sede</Text>
                            <Text style={styles.metaValue}>{clase.nombre_sede || 'Campus Principal'}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.metaItem}>
                        <Users size={20} color={theme.colors.primary} />
                        <View style={styles.metaTextCol}>
                            <Text style={styles.metaLabel}>Cupo Máximo</Text>
                            <Text style={styles.metaValue}>{clase.cupo_maximo || 'N/A'} alumnos</Text>
                        </View>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Descripción</Text>
                <Text style={styles.description}>{clase.descripcion || 'Sin descripción detallada de la clase.'}</Text>

                {/* Lista de Instructores asignados */}
                {clase.instructores && clase.instructores.length > 0 && (
                    <View style={styles.instructorsSection}>
                        <Text style={styles.sectionTitle}>Instructores</Text>
                        {clase.instructores.map((inst, idx) => (
                            <View key={idx} style={styles.instructorCard}>
                                <View style={styles.instructorAvatar}>
                                    <UserCheck size={20} color={theme.colors.white} />
                                </View>
                                <View style={styles.instructorInfo}>
                                    <Text style={styles.instructorName}>{inst.nombre_instructor}</Text>
                                    <Text style={styles.instructorRole}>{inst.rol_instructor}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                {/* Lista de Estudiantes Inscritos protegida (Solo visible si hay datos y se es personal del Skatepark) */}
                {(primaryRole === 'instructor' || primaryRole === 'administrador') && clase.estudiantes && clase.estudiantes.length > 0 && (
                    <View style={[styles.instructorsSection, { marginTop: 0 }]}>
                        <Text style={styles.sectionTitle}>Estudiantes Activos ({clase.estudiantes.length})</Text>
                        {clase.estudiantes.map((est, idx) => (
                            <View key={idx} style={styles.instructorCard}>
                                <View style={[styles.instructorAvatar, { backgroundColor: theme.colors.secondary }]}>
                                    <Users size={18} color={theme.colors.white} />
                                </View>
                                <View style={styles.instructorInfo}>
                                    <Text style={styles.instructorName} numberOfLines={1}>{est.nombre_estudiante}</Text>
                                    <Text style={styles.instructorRole}>Tel: {est.telefono || 'No registrado'}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

            </View>
        </ScrollView>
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
        alignItems: 'center',
    },
    headerCover: {
        width: '100%',
        height: 180,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    coverOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    coverIcon: {
        position: 'absolute',
    },
    content: {
        padding: theme.spacing.lg,
        marginTop: -20,
        backgroundColor: theme.colors.background,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.sm,
    },
    category: {
        fontSize: 14,
        fontWeight: 'bold',
        color: theme.colors.secondary,
        textTransform: 'uppercase',
    },
    statusBadge: {
        backgroundColor: '#E8F5E9',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#A5D6A7',
    },
    statusBadgeFull: {
        backgroundColor: '#FFEBEE',
        borderColor: '#EF9A9A',
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: theme.colors.success,
    },
    statusTextFull: {
        color: theme.colors.error,
    },
    title: {
        ...theme.typography.heading,
        fontSize: 26,
        marginBottom: theme.spacing.xl,
        lineHeight: 32,
    },
    metaBox: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.md,
        marginBottom: theme.spacing.xl,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
    },
    metaTextCol: {
        marginLeft: 12,
        flex: 1,
    },
    metaLabel: {
        fontSize: 12,
        color: theme.colors.textMuted,
        marginBottom: 2,
    },
    metaValue: {
        fontSize: 15,
        fontWeight: '600',
        color: theme.colors.text,
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.border,
        marginVertical: 4,
    },
    sectionTitle: {
        ...theme.typography.title,
        fontSize: 18,
        marginBottom: theme.spacing.md,
        marginTop: 10,
    },
    description: {
        ...theme.typography.body,
        lineHeight: 24,
        color: theme.colors.textMuted,
        marginBottom: theme.spacing.xl,
    },
    instructorsSection: {
        marginTop: 10,
        marginBottom: 40,
    },
    instructorCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        marginBottom: theme.spacing.sm,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadows.soft,
        borderColor: theme.colors.border,
        borderWidth: 1.5,
    },
    instructorAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    instructorInfo: {
        flex: 1,
    },
    instructorName: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
        marginBottom: 2,
    },
    instructorRole: {
        fontSize: 13,
        color: theme.colors.textMuted,
    }
});
