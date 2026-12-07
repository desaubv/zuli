function getNow() {
    return Date.now();
}

function isDateObject(value) {
    return value instanceof Date && !isNaN(value.getTime());
}

function isValidTimestamp(value) {
    return (
        typeof value === "number" &&
        Number.isFinite(value) &&
        !Number.isNaN(new Date(value).getTime())
    );
};

function toDate(value) {
    if (value instanceof Date) {
        return isNaN(value.getTime()) ? null : value;
    }

    if (typeof value === "number" && isValidTimestamp(value)) {
        return new Date(value);
    }

    if (typeof value === "string") {
        return new Date(value);
    }

    return null;
};

function timestampToDate(timestamp, options = {}) {
    if (!isValidTimestamp(timestamp)) return null;

    const date = new Date(timestamp);

    const {
        year,
        month,
        day,
        hours,
        minutes,
        seconds,
        milliseconds
    } = options;

    if (year !== undefined) date.setFullYear(year);
    if (month !== undefined) date.setMonth(month);
    if (day !== undefined) date.setDate(day);
    if (hours !== undefined) date.setHours(hours);
    if (minutes !== undefined) date.setMinutes(minutes);
    if (seconds !== undefined) date.setSeconds(seconds);
    if (milliseconds !== undefined) date.setMilliseconds(milliseconds);

    return date;
};


const dateToRelativeString = (date) => {
    console.log(date);
    const target = toDate(date);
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


function dateToString(date, format = "YYYY-MM-DD HH:mm:ss") {
    if (!(date instanceof Date) || isNaN(date.getTime())) {
        return null;
    }

    // Token	Descripción	Ejemplo
    // YYYY	Año completo	2026
    // YY	Año corto	26
    // MM	Mes (2 dígitos)	12
    // M	Mes	12
    // DD	Día (2 dígitos)	04
    // D	Día	4
    // HH	Hora 24 h (2 dígitos)	09
    // H	Hora 24 h	9
    // hh	Hora 12 h (2 dígitos)	09
    // h	Hora 12 h	9
    // mm	Minutos	05
    // ss	Segundos	08
    // SSS	Milisegundos	123
    // A	AM/PM	PM
    // a	am/pm	pm

    const pad = (value, length = 2) =>
        String(value).padStart(length, "0");

    const hours = date.getHours();

    const tokens = {
        YYYY: date.getFullYear(),
        YY: pad(date.getFullYear() % 100),

        MM: pad(date.getMonth() + 1),
        M: date.getMonth() + 1,

        DD: pad(date.getDate()),
        D: date.getDate(),

        HH: pad(hours),
        H: hours,

        hh: pad(hours % 12 || 12),
        h: hours % 12 || 12,

        mm: pad(date.getMinutes()),
        ss: pad(date.getSeconds()),
        SSS: pad(date.getMilliseconds(), 3),

        A: hours < 12 ? "AM" : "PM",
        a: hours < 12 ? "am" : "pm",
    };

    return format.replace(
        /YYYY|YY|SSS|MM|M|DD|D|HH|H|hh|h|mm|ss|A|a/g,
        token => tokens[token]
    );
}



export {
    getNow,
    isDateObject,
    isValidTimestamp,
    toDate,
    timestampToDate,

    dateToRelativeString,
    dateToString,
};
