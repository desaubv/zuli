
const formatDate = (date) => {
    const target = new Date(Number(date));
    const now = new Date();

    if (isNaN(target.getTime())) return "";

    const diffMs = target.getTime() - now.getTime();
    const absDiffMs = Math.abs(diffMs);

    const diffSeconds = Math.floor(absDiffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    const isFuture = diffMs > 0;

    const time = target.toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });

    const relative = (value, singular, plural) => {
        return `${value} ${value === 1 ? singular : plural}`;
    };

    // Justo ahora
    if (diffSeconds < 10) {
        return "Justo ahora";
    }

    // Segundos
    if (diffSeconds < 60) {
        return isFuture
            ? `En ${relative(diffSeconds, "segundo", "segundos")}`
            : `Hace ${relative(diffSeconds, "segundo", "segundos")}`;
    }

    // Minutos
    if (diffMinutes < 60) {
        return isFuture
            ? `En ${relative(diffMinutes, "minuto", "minutos")}`
            : `Hace ${relative(diffMinutes, "minuto", "minutos")}`;
    }

    // Horas y minutos (hasta 24 horas)
    if (diffHours < 24) {
        const remainingMinutes = diffMinutes % 60;

        const hoursText = relative(
            diffHours,
            "hora",
            "horas"
        );

        const minutesText = remainingMinutes > 0
            ? relative(remainingMinutes, "minuto", "minutos")
            : "";

        const duration = minutesText
            ? `${hoursText} y ${minutesText}`
            : hoursText;

        return isFuture
            ? `En ${duration}`
            : `Hace ${duration}`;
    }

    // Normalizar fechas para comparar únicamente el día
    const targetDay = new Date(
        target.getFullYear(),
        target.getMonth(),
        target.getDate()
    );

    const today = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );

    const diffCalendarDays = Math.round(
        (targetDay - today) / (1000 * 60 * 60 * 24)
    );

    // Hoy
    if (diffCalendarDays === 0) {
        return `Hoy, ${time}`;
    }

    // Ayer
    if (diffCalendarDays === -1) {
        return `Ayer, ${time}`;
    }

    // Mañana
    if (diffCalendarDays === 1) {
        return `Mañana, ${time}`;
    }

    // Próximos 7 días
    if (diffCalendarDays > 1 && diffCalendarDays <= 7) {
        const weekday = target.toLocaleDateString("es-MX", {
            weekday: "long",
        });

        return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${time}`;
    }

    // Mismo año
    if (target.getFullYear() === now.getFullYear()) {
        const dayMonth = target.toLocaleDateString("es-MX", {
            day: "numeric",
            month: "short",
        });

        return `${dayMonth}, ${time}`;
    }

    // Otros años
    const fullDate = target.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

    return `${fullDate}, ${time}`;
};

export {
    formatDate,
};
