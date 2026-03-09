export const theme = {
    colors: {
        primary: '#0B0A1A', // Azul marino muy oscuro / casi negro (Base)
        primaryLight: '#E8EAFD', // Pastel para fondos y acentos (Inspirado en médico)
        secondary: '#D04D4D', // Rojo suave (Acento)
        secondaryLight: '#FFE8E8', // Pastel secundario
        background: '#FFFFFF',
        surface: '#FAFAFB', // Gris ultra claro y limpio
        text: '#090909', // Casi negro para máxima legibilidad
        textMuted: '#8E8E93', // Gris iOS-style
        border: '#F1F1F2',
        white: '#FFFFFF',

        // Status modernos
        success: '#34C759',
        warning: '#FF9500',
        error: '#FF3B30',

        // Colores de servicio (Inspirados en la imagen médica)
        service1: '#E1F5FE', // Azul claro
        service2: '#FFF3E0', // Naranja claro
        service3: '#E8F5E9', // Verde claro
        service4: '#F3E5F5', // Púrpura claro
    },
    spacing: {
        xs: 4,
        sm: 10,
        md: 20,
        lg: 30,
        xl: 40,
        xxl: 60,
    },
    borderRadius: {
        sm: 12,
        md: 18,
        lg: 26,
        xl: 36, // Muy redondeado para el look premium
        round: 9999,
    },
    typography: {
        heading: {
            fontSize: 34,
            fontWeight: '900', // Muy pesado para títulos principales
            color: '#0B0A1A',
            letterSpacing: -1,
        },
        title: {
            fontSize: 26,
            fontWeight: '800',
            color: '#0B0A1A',
            letterSpacing: -0.5,
        },
        subtitle: {
            fontSize: 18,
            fontWeight: '700',
            color: '#0B0A1A',
        },
        body: {
            fontSize: 16,
            color: '#444446',
            lineHeight: 24,
            fontWeight: '500',
        },
        caption: {
            fontSize: 13,
            color: '#8E8E93',
            fontWeight: '600',
        }
    },
    shadows: {
        none: {
            boxShadow: 'none',
        },
        soft: {
            boxShadow: '0 2px 15px rgba(0, 0, 0, 0.04)',
        },
        medium: {
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.06)',
        },
        heavy: {
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.1)',
        }
    }
};
