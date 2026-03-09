import AsyncStorage from '@react-native-async-storage/async-storage';

export const storeAuthData = async (token, user) => {
    try {
        await AsyncStorage.setItem('userToken', token);
        await AsyncStorage.setItem('userData', JSON.stringify(user));
    } catch (e) {
        console.error('Error guardando los datos de autenticación', e);
    }
};

export const clearAuthData = async () => {
    try {
        await AsyncStorage.removeItem('userToken');
        await AsyncStorage.removeItem('userData');
    } catch (e) {
        console.error('Error borrando los datos de autenticación', e);
    }
};

export const getAuthData = async () => {
    try {
        const token = await AsyncStorage.getItem('userToken');
        const userStr = await AsyncStorage.getItem('userData');
        let user = null;

        if (userStr) {
            try {
                user = JSON.parse(userStr);
            } catch (e) {
                console.error('Error parseando userData', e);
            }
        }

        return { token, user };
    } catch (e) {
        console.error('Error obteniendo los datos de autenticación', e);
        return { token: null, user: null };
    }
};

/**
 * Función de utilidad para determinar el rol principal basado en jerarquía
 * Jerarquía: Administrador > Instructor > Estudiante > Cliente
 */
export const getPrimaryRole = (rolesArray) => {
    if (!rolesArray || rolesArray.length === 0) return 'cliente'; // Fallback

    const rolesL = rolesArray.map(r => r.toLowerCase());

    if (rolesL.includes('administrador')) return 'administrador';
    if (rolesL.includes('instructor')) return 'instructor';
    if (rolesL.includes('estudiante')) return 'estudiante';

    return 'cliente'; // Default si tiene perfil cliente
}
