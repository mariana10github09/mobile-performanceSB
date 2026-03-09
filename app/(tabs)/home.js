import { useRouter } from 'expo-router';
import { BookOpen, Box, Calendar as CalendarIcon, Clock, Search, ShoppingBag, ShoppingCart, Users } from 'lucide-react-native';
import { useContext } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../src/constants/theme';
import { AuthContext } from '../../src/context/AuthContext';

export default function HomeScreen() {
    const { user, primaryRole } = useContext(AuthContext);
    const router = useRouter();

    const renderServiceCategories = () => {
        if (primaryRole !== 'administrador') return null;

        return (
            <>
                <Text style={styles.sectionTitle}>Gestión Administrativa</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.serviceScroll}>
                    <ServiceBtn icon={<Users size={24} color="#0288D1" />} label="Usuarios" color={theme.colors.service1} onPress={() => router.push('/admin/users')} />
                    <ServiceBtn icon={<Box size={24} color="#F57C00" />} label="Productos" color={theme.colors.service2} onPress={() => router.push('/admin/products')} />
                    <ServiceBtn icon={<BookOpen size={24} color="#388E3C" />} label="Clases" color={theme.colors.service3} onPress={() => router.push('/admin/classes')} />
                    <ServiceBtn icon={<ShoppingBag size={24} color="#7B1FA2" />} label="Ventas" color={theme.colors.service4} onPress={() => router.push('/admin/sales')} />
                </ScrollView>
            </>
        );
    };

    const renderAdminDashboard = () => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Métricas del Sistema</Text>
            <View style={styles.metricsRow}>
                <MetricCard label="Ventas Hoy" value="$420.000" sub="+12%" color="#4CAF50" />
                <MetricCard label="Usuarios" value="1.240" sub="Activos" color="#2196F3" />
                <MetricCard label="Pendientes" value="8" sub="Órdenes" color="#FF9800" />
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Accesos Directos</Text>
            <View style={styles.grid}>
                <DashboardCard
                    icon={<Users size={28} color={theme.colors.primary} />}
                    title="Usuarios"
                    subtitle="Gestionar perfiles"
                    onPress={() => router.push('/admin/users')}
                />
                <DashboardCard
                    icon={<Box size={28} color={theme.colors.primary} />}
                    title="Productos"
                    subtitle="Inventario"
                    onPress={() => router.push('/admin/products')}
                />
                <DashboardCard
                    icon={<BookOpen size={28} color={theme.colors.primary} />}
                    title="Clases"
                    subtitle="Horarios"
                    onPress={() => router.push('/admin/classes')}
                />
                <DashboardCard
                    icon={<ShoppingBag size={28} color={theme.colors.primary} />}
                    title="Ventas"
                    subtitle="Historial"
                    onPress={() => router.push('/admin/sales')}
                />
            </View>
        </View>
    );

    const renderClientDashboard = () => (
        <View style={styles.section}>
            <View style={styles.highlightSection}>
                <View style={styles.highlightTextContent}>
                    <Text style={styles.highlightTitle}>Skate Pro Series</Text>
                    <Text style={styles.highlightDesc}>Nuevos modelos de tablas profesionales disponibles ahora.</Text>
                    <TouchableOpacity style={styles.highlightAction} onPress={() => router.push('/(tabs)/tienda')}>
                        <Text style={styles.highlightActionText}>Explorar Tienda</Text>
                    </TouchableOpacity>
                </View>
                <View style={[styles.highlightBlob, { backgroundColor: theme.colors.primaryLight }]} />
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Mi Actividad</Text>
            <View style={styles.grid}>
                <DashboardCard
                    icon={<ShoppingCart size={28} color={theme.colors.primary} />}
                    title="Mi Carrito"
                    subtitle="Finalizar compra"
                    onPress={() => router.push('/shop/cart')}
                />
                <DashboardCard
                    icon={<Clock size={28} color={theme.colors.primary} />}
                    title="Mis Compras"
                    subtitle="Historial"
                    onPress={() => router.push('/shop/history')}
                />
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Próximos Eventos</Text>
            <TouchableOpacity style={styles.eventCard} onPress={() => router.push('/(tabs)/eventos')}>
                <View style={[styles.eventIcon, { backgroundColor: theme.colors.service2 }]}>
                    <CalendarIcon size={24} color="#F57C00" />
                </View>
                <View style={styles.eventInfo}>
                    <Text style={styles.eventTitle}>Skate Jam 2024</Text>
                    <Text style={styles.eventDate}>12 de Septiembre, 10:30 AM</Text>
                </View>
                <Text style={styles.eventMore}>→</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                {/* Elite Header */}
                <View style={styles.topBar}>
                    <View>
                        <Text style={styles.greeting}>Hola,</Text>
                        <Text style={styles.name}>{user?.nombre || 'Usuario'}</Text>
                    </View>
                    <View style={styles.profileContainer}>
                        <View style={styles.profileBadge}>
                            <Text style={styles.profileInitial}>
                                {user?.nombre ? user.nombre.charAt(0).toUpperCase() : 'U'}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Search Decorative Bar */}
                <View style={styles.searchBar}>
                    <Search size={20} color={theme.colors.textMuted} />
                    <Text style={styles.searchText}>Buscar servicios, productos...</Text>
                </View>

                {/* Content based on role */}
                {renderServiceCategories()}

                {primaryRole === 'administrador' && renderAdminDashboard()}
                {(primaryRole === 'cliente' || primaryRole === 'estudiante' || primaryRole === 'instructor') && renderClientDashboard()}

            </ScrollView>
        </SafeAreaView>
    );
}

const ServiceBtn = ({ icon, label, color, onPress }) => (
    <TouchableOpacity style={styles.serviceItem} onPress={onPress}>
        <View style={[styles.serviceIconWrap, { backgroundColor: color }]}>
            {icon}
        </View>
        <Text style={styles.serviceLabel}>{label}</Text>
    </TouchableOpacity>
);

const MetricCard = ({ label, value, sub, color }) => (
    <View style={styles.metricCard}>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={[styles.metricValue, { color }]}>{value}</Text>
        <Text style={styles.metricSub}>{sub}</Text>
    </View>
);

const DashboardCard = ({ icon, title, subtitle, onPress }) => (
    <TouchableOpacity style={styles.dashCard} onPress={onPress} activeOpacity={0.7}>
        <View style={styles.dashIconWrapper}>{icon}</View>
        <View>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardSubtitle}>{subtitle}</Text>
        </View>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.white,
    },
    scroll: {
        paddingHorizontal: theme.spacing.lg,
        paddingTop: 10,
        paddingBottom: 110,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    greeting: {
        ...theme.typography.body,
        fontSize: 18,
        color: theme.colors.textMuted,
        fontWeight: '600',
    },
    name: {
        ...theme.typography.heading,
        fontSize: 30,
        marginTop: -4,
    },
    profileContainer: {
        width: 54,
        height: 54,
        borderRadius: 27,
        padding: 2,
        borderWidth: 2,
        borderColor: theme.colors.border,
    },
    profileBadge: {
        flex: 1,
        borderRadius: 25,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileInitial: {
        color: theme.colors.white,
        fontWeight: '900',
        fontSize: 20,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        height: 56,
        borderRadius: theme.borderRadius.lg,
        paddingHorizontal: 20,
        marginBottom: 30,
        borderWidth: 1.5,
        borderColor: theme.colors.border,
    },
    searchText: {
        color: theme.colors.textMuted,
        fontSize: 15,
        fontWeight: '600',
        marginLeft: 12,
    },
    sectionTitle: {
        ...theme.typography.title,
        marginBottom: 20,
    },
    serviceScroll: {
        paddingBottom: 10,
        gap: 16,
    },
    serviceItem: {
        alignItems: 'center',
        width: 80,
    },
    serviceIconWrap: {
        width: 64,
        height: 64,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        ...theme.shadows.soft,
    },
    serviceLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: theme.colors.text,
        textAlign: 'center',
    },
    section: {
        marginTop: 20,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    dashCard: {
        width: '48%',
        backgroundColor: theme.colors.white,
        padding: 20,
        borderRadius: theme.borderRadius.xl,
        marginBottom: theme.spacing.md,
        ...theme.shadows.medium,
        borderWidth: 1.5,
        borderColor: theme.colors.border,
    },
    dashIconWrapper: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: theme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '900',
        color: theme.colors.text,
        marginBottom: 2,
    },
    cardSubtitle: {
        fontSize: 12,
        color: theme.colors.textMuted,
        fontWeight: '700',
    },
    metricsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    metricCard: {
        width: '31%',
        backgroundColor: theme.colors.white,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: theme.colors.border,
        ...theme.shadows.soft,
        alignItems: 'center',
    },
    metricLabel: {
        fontSize: 10,
        fontWeight: '900',
        color: theme.colors.textMuted,
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    metricValue: {
        fontSize: 16,
        fontWeight: '900',
    },
    metricSub: {
        fontSize: 10,
        color: theme.colors.textMuted,
        fontWeight: '700',
        marginTop: 2,
    },
    highlightSection: {
        backgroundColor: theme.colors.primary,
        borderRadius: theme.borderRadius.xl,
        padding: 30,
        overflow: 'hidden',
        position: 'relative',
        ...theme.shadows.heavy,
    },
    highlightTextContent: {
        zIndex: 10,
        maxWidth: '70%',
    },
    highlightTitle: {
        color: theme.colors.white,
        fontSize: 24,
        fontWeight: '900',
        marginBottom: 8,
    },
    highlightDesc: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 14,
        fontWeight: '600',
        lineHeight: 20,
        marginBottom: 24,
    },
    highlightAction: {
        backgroundColor: theme.colors.white,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 16,
        alignSelf: 'flex-start',
    },
    highlightActionText: {
        color: theme.colors.primary,
        fontWeight: '900',
        fontSize: 14,
    },
    highlightBlob: {
        position: 'absolute',
        top: -20,
        right: -40,
        width: 180,
        height: 180,
        borderRadius: 90,
        opacity: 0.2,
    },
    eventCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
        padding: 16,
        borderRadius: theme.borderRadius.xl,
        ...theme.shadows.medium,
        borderWidth: 1.5,
        borderColor: theme.colors.border,
    },
    eventIcon: {
        width: 54,
        height: 54,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    eventInfo: {
        flex: 1,
        marginLeft: 16,
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: '900',
        color: theme.colors.text,
    },
    eventDate: {
        fontSize: 13,
        color: theme.colors.textMuted,
        fontWeight: '700',
    },
    eventMore: {
        fontSize: 20,
        color: theme.colors.textMuted,
        fontWeight: 'bold',
    }
});
