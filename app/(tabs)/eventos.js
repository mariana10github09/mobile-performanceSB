import { useRouter } from 'expo-router';
import { Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../src/constants/theme';
import api from '../../src/services/api';

export default function EventosScreen() {
    const [eventos, setEventos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    const loadEvents = async () => {
        try {
            setIsLoading(true);
            // Backend devuelve GET /api/eventos activos
            const res = await api.get('/eventos');
            setEventos(res.data);
        } catch (err) {
            console.error("Error cargando eventos", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadEvents();
    }, []);

    const formatearFecha = (fechaStr, horaStr) => {
        const d = new Date(fechaStr + 'T00:00:00'); // Forzar hora local para evitar desfase
        const day = d.getDate().toString().padStart(2, '0');
        const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
        const monthName = months[d.getMonth()];
        const time = horaStr ? horaStr.substring(0, 5) : '';
        return { day, monthName, time };
    };

    const renderItem = ({ item }) => {
        const { day, monthName, time } = formatearFecha(item.fecha_evento, item.hora_evento);

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.7}
                onPress={() => router.push(`/events/${item.id_evento}`)}
            >
                <View style={styles.dateBadge}>
                    <Text style={styles.badgeDay}>{day}</Text>
                    <Text style={styles.badgeMonth}>{monthName}</Text>
                </View>

                <View style={styles.infoContainer}>
                    <View style={styles.categoryRow}>
                        <Text style={styles.category}>{item.nombre_categoria_evento || 'SKATE'}</Text>
                        {item.precio === 0 || item.precio === "0.00" || item.precio === null ? (
                            <Text style={styles.freeBadge}>GRATIS</Text>
                        ) : (
                            <Text style={styles.priceBadge}>${Number(item.precio).toLocaleString('es-CO')}</Text>
                        )}
                    </View>

                    <Text style={styles.title} numberOfLines={2}>{item.titulo}</Text>

                    <View style={styles.metaRow}>
                        <Clock size={16} color={theme.colors.primary} strokeWidth={2.5} />
                        <Text style={styles.metaText}>{time} HS</Text>
                    </View>

                    <View style={styles.metaRow}>
                        <MapPin size={16} color={theme.colors.primary} strokeWidth={2.5} />
                        <Text style={styles.metaText} numberOfLines={1}>{item.nombre_sede || item.ubicacion || 'Centro de Alto Rendimiento'}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={{ height: 10 }} />

            <FlatList
                data={eventos}
                keyExtractor={(item) => item.id_evento.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={isLoading} onRefresh={loadEvents} tintColor={theme.colors.primary} />
                }
                ListEmptyComponent={() => (
                    !isLoading && (
                        <View style={styles.emptyContainer}>
                            <CalendarIcon size={48} color={theme.colors.border} />
                            <Text style={styles.emptyText}>No hay eventos programados por ahora.</Text>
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
        paddingHorizontal: 24,
        paddingBottom: 110,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: theme.colors.white,
        borderRadius: 24,
        marginBottom: 20,
        padding: 16,
        borderWidth: 1.5,
        borderColor: theme.colors.border,
        ...theme.shadows.medium,
    },
    dateBadge: {
        width: 64,
        height: 74,
        backgroundColor: theme.colors.primaryLight,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    badgeDay: {
        fontSize: 24,
        fontWeight: '900',
        color: theme.colors.primary,
    },
    badgeMonth: {
        fontSize: 10,
        color: theme.colors.primary,
        textTransform: 'uppercase',
        fontWeight: '800',
        marginTop: 2,
    },
    infoContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    categoryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    category: {
        fontSize: 10,
        color: theme.colors.primary,
        fontWeight: '900',
        textTransform: 'uppercase',
        backgroundColor: theme.colors.surface,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    freeBadge: {
        fontSize: 10,
        fontWeight: '900',
        color: theme.colors.success,
        textTransform: 'uppercase',
    },
    priceBadge: {
        fontSize: 14,
        fontWeight: '900',
        color: theme.colors.text,
    },
    title: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.text,
        marginBottom: 10,
        lineHeight: 22,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    metaText: {
        fontSize: 13,
        color: theme.colors.textMuted,
        marginLeft: 8,
        fontWeight: '600',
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
