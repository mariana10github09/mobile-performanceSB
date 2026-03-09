import { useLocalSearchParams } from 'expo-router';
import { Calendar as CalendarIcon, Clock, Info, MapPin } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../src/components/ui/Button';
import { theme } from '../../src/constants/theme';
import api from '../../src/services/api';

export default function EventDetailScreen() {
    const { id } = useLocalSearchParams();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadEvent();
    }, [id]);

    const loadEvent = async () => {
        try {
            const res = await api.get(`/eventos/${id}`);
            setEvent(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `¡Asiste a ${event.titulo}! El evento será el ${event.fecha_evento} en ${event.ubicacion || event.nombre_sede}.`,
            });
        } catch (error) {
            console.error(error.message);
        }
    };

    const formatearFechaExtendida = (fechaStr) => {
        const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const d = new Date(fechaStr);
        return d.toLocaleDateString('es-ES', opciones);
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    if (!event) return null;

    const isFree = event.precio === 0 || event.precio === "0.00" || event.precio === null;

    return (
        <ScrollView style={styles.container}>
            {/* Placeholder de imagen para el evento (la API no parece devolver imgs directas para eventos, simulamos un header) */}
            <View style={styles.headerCover}>
                <View style={styles.coverOverlay} />
                <CalendarIcon size={64} color="rgba(255,255,255,0.4)" style={styles.coverIcon} />
            </View>

            <View style={styles.content}>
                <View style={styles.titleRow}>
                    <Text style={styles.category}>{event.nombre_categoria_evento}</Text>
                    <View style={[styles.priceTag, isFree && styles.priceTagFree]}>
                        <Text style={[styles.priceTagText, isFree && styles.priceTagTextFree]}>
                            {isFree ? 'ENTRADA LIBRE' : `$${Number(event.precio).toLocaleString('es-CO')}`}
                        </Text>
                    </View>
                </View>

                <Text style={styles.title}>{event.titulo}</Text>

                <View style={styles.metaBox}>
                    <View style={styles.metaItem}>
                        <CalendarIcon size={20} color={theme.colors.primary} />
                        <View style={styles.metaTextCol}>
                            <Text style={styles.metaLabel}>Fecha</Text>
                            <Text style={styles.metaValue}>{formatearFechaExtendida(event.fecha_evento)}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.metaItem}>
                        <Clock size={20} color={theme.colors.primary} />
                        <View style={styles.metaTextCol}>
                            <Text style={styles.metaLabel}>Hora</Text>
                            <Text style={styles.metaValue}>{event.hora_evento ? event.hora_evento.substring(0, 5) : 'Por confirmar'}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.metaItem}>
                        <MapPin size={20} color={theme.colors.primary} />
                        <View style={styles.metaTextCol}>
                            <Text style={styles.metaLabel}>Ubicación</Text>
                            <Text style={styles.metaValue}>{event.nombre_sede || event.ubicacion || '-'}</Text>
                        </View>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Acerca del evento</Text>
                <Text style={styles.description}>{event.descripcion || 'Sin descripción disponible.'}</Text>

                <View style={styles.infoAlert}>
                    <Info size={20} color={theme.colors.primary} style={{ marginRight: 10 }} />
                    <Text style={styles.infoAlertText}>Los cupos pueden ser limitados. Llega temprano para asegurar tu lugar.</Text>
                </View>

                <View style={styles.actionRow}>
                    <Button
                        title="Compartir Evento"
                        variant="outline"
                        style={styles.shareBtn}
                        textStyle={{ marginLeft: 8 }}
                        onPress={handleShare}
                    />
                </View>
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
        height: 200,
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
        fontSize: 12,
        fontWeight: 'bold',
        color: theme.colors.secondary,
        textTransform: 'uppercase',
    },
    priceTag: {
        backgroundColor: theme.colors.surface,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    priceTagFree: {
        backgroundColor: '#E8F5E9',
        borderColor: '#A5D6A7',
    },
    priceTagText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    priceTagTextFree: {
        color: theme.colors.success,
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
    },
    description: {
        ...theme.typography.body,
        lineHeight: 24,
        color: theme.colors.textMuted,
        marginBottom: theme.spacing.xl,
    },
    infoAlert: {
        flexDirection: 'row',
        backgroundColor: '#E3F2FD',
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    infoAlertText: {
        flex: 1,
        fontSize: 13,
        color: '#1565C0',
        lineHeight: 18,
    },
    actionRow: {
        flexDirection: 'row',
        paddingBottom: 40,
    },
    shareBtn: {
        flex: 1,
    }
});
