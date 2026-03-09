import { useRouter } from 'expo-router';
import { useContext, useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { theme } from '../src/constants/theme';
import { AuthContext } from '../src/context/AuthContext';

export default function Index() {
    const { isLoading, token, primaryRole } = useContext(AuthContext);
    const router = useRouter();

    useEffect(() => {
        if (!isLoading) {
            if (!token) {
                // No hay sesión, llevar a login
                router.replace('/auth/login');
            } else {
                // Hay sesión, llevar al home protegido y al tab correspondiente
                router.replace('/(tabs)/home');
            }
        }
    }, [isLoading, token, router]);

    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.background,
    },
});
