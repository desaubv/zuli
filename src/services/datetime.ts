export interface TimestampToDateOptions {
    year?: number;
    month?: number;
    day?: number;
    hours?: number;
    minutes?: number;
    seconds?: number;
    milliseconds?: number;
}

export type DateInput = Date | number | string;

function getNow(): number {
    return Date.now();
}

function isDateObject(value: unknown): value is Date {
    return value instanceof Date && !isNaN(value.getTime());
}

function isValidTimestamp(value: unknown): value is number {
    return (
        typeof value === "number" &&
        Number.isFinite(value) &&
        !Number.isNaN(new Date(value).getTime())
    );
}

function toDate(value: unknown): Date | null {
    if (value instanceof Date) {
        return isNaN(value.getTime()) ? null : value;
    }

    if (typeof value === "number" && isValidTimestamp(value)) {
        return new Date(value);
    }

    if (typeof value === "string") {
        const parsed = new Date(value);
        return isNaN(parsed.getTime()) ? null : parsed;
    }

    return null;
}

function timestampToDate(
    timestamp: number,
    options: TimestampToDateOptions = {}
): Date | null {
    if (!isValidTimestamp(timestamp)) return null;

    const date = new Date(timestamp);

    const {
        year,
        month,
        day,
        hours,
        minutes,
        seconds,
        milliseconds,
    } = options;

    if (year !== undefined) date.setFullYear(year);
    if (month !== undefined) date.setMonth(month);
    if (day !== undefined) date.setDate(day);
    if (hours !== undefined) date.setHours(hours);
    if (minutes !== undefined) date.setMinutes(minutes);
    if (seconds !== undefined) date.setSeconds(seconds);
    if (milliseconds !== undefined) date.setMilliseconds(milliseconds);

    return date;
}

const dateToRelativeString = (date: DateInput): string => {
    const target = toDate(date);
    const now = new Date();

    if (!target || isNaN(target.getTime())) return "";

    const diffMs = target.getTime() - now.getTime();
    const absDiffMs = Math.abs(diffMs);

    const diffSeconds = Math.floor(absDiffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);

    const isFuture = diffMs > 0;

    const time = target.toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });

    const relative = (value: number, singular: string, plural: string): string => {
        return `${value} ${value === 1 ? singular : plural}`;
    };

    if (diffSeconds < 10) {
        return "Justo ahora";
    }

    if (diffSeconds < 60) {
        return isFuture
            ? `En ${relative(diffSeconds, "segundo", "segundos")}`
            : `Hace ${relative(diffSeconds, "segundo", "segundos")}`;
    }

    if (diffMinutes < 60) {
        return isFuture
            ? `En ${relative(diffMinutes, "minuto", "minutos")}`
            : `Hace ${relative(diffMinutes, "minuto", "minutos")}`;
    }

    if (diffHours < 24) {
        const remainingMinutes = diffMinutes % 60;

        const hoursText = relative(diffHours, "hora", "horas");

        const minutesText =
            remainingMinutes > 0
                ? relative(remainingMinutes, "minuto", "minutos")
                : "";

        const duration = minutesText
            ? `${hoursText} y ${minutesText}`
            : hoursText;

        return isFuture ? `En ${duration}` : `Hace ${duration}`;
    }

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
        (targetDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffCalendarDays === 0) {
        return `Hoy, ${time}`;
    }

    if (diffCalendarDays === -1) {
        return `Ayer, ${time}`;
    }

    if (diffCalendarDays === 1) {
        return `Mañana, ${time}`;
    }

    if (diffCalendarDays > 1 && diffCalendarDays <= 7) {
        const weekday = target.toLocaleDateString("es-MX", {
            weekday: "long",
        });

        return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${time}`;
    }

    if (target.getFullYear() === now.getFullYear()) {
        const dayMonth = target.toLocaleDateString("es-MX", {
            day: "numeric",
            month: "short",
        });

        return `${dayMonth}, ${time}`;
    }

    const fullDate = target.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

    return `${fullDate}, ${time}`;
};

function dateToString(
    date: Date,
    format = "YYYY-MM-DD HH:mm:ss"
): string | null {
    if (!(date instanceof Date) || isNaN(date.getTime())) {
        return null;
    }

    const pad = (value: number, length = 2): string =>
        String(value).padStart(length, "0");

    const hours = date.getHours();

    const tokens: Record<string, string | number> = {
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
        (token) => String(tokens[token])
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
