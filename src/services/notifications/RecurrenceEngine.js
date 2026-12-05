import {
    addDays,
    addMonths,
    addYears,
    combineDateAndTime,
    daysInMonth,
    formatDateOnly,
    parseDateOnly,
    validateTime,
    weekdayMondayFirst,
} from "./utils/dateUtils";

/**
 * Pure recurrence calculator. It does not access SQLite or Expo Notifications.
 *
 * Input:
 * {
 *   type: "once" | "daily" | "weekly" | "monthly" | "yearly",
 *   every: 1,
 *   jump: 0,
 *   start_date: "2026-12-04",
 *   end_date: null,
 *   stop_at: null,
 *   value: "0,2,6", // weekly weekdays or monthly day numbers
 *   timezone: "local"
 * }
 *
 * times: ["08:00", "16:00"]
 *
 * Output:
 * [
 *   {
 *     occurrence: 1,          // selected date candidate, before time expansion
 *     execution: 1,            // individual scheduled notification
 *     date: "2026-12-04",
 *     time: "08:00",
 *     scheduledAt: "2026-12-04T08:00",
 *     timezone: "local"
 *   }
 * ]
 *
 * every/jump apply to date candidates, before times are expanded.
 * stop_at counts individual date+time executions.
 */
export function generateExecutions(recurringDate, times, options = {}) {
    validateRecurringDate(recurringDate);

    if (!Array.isArray(times) || times.length === 0) {
        throw new RangeError("times must contain at least one HH:mm value.");
    }

    const normalizedTimes = [...new Set(times.map(validateTime))].sort();

    const start = parseDateOnly(recurringDate.start_date, "start_date");
    const end = recurringDate.end_date == null
        ? null
        : parseDateOnly(recurringDate.end_date, "end_date");

    if (end && end.getTime() < start.getTime()) {
        throw new RangeError("end_date cannot be earlier than start_date.");
    }

    const every = Number(recurringDate.every ?? 1);
    const jump = Number(recurringDate.jump ?? 0);
    const stopAt = recurringDate.stop_at == null
        ? null
        : Number(recurringDate.stop_at);

    const maxExecutions = normalizeLimit(options.limit);
    const maxCandidates = normalizeLimit(options.maxCandidates) ?? 100000;
    const timezone = recurringDate.timezone ?? "local";

    const result = [];
    let candidateIndex = 0;
    let executionIndex = 0;

    for (const date of iterateCandidateDates(recurringDate, start, end, maxCandidates)) {
        candidateIndex += 1;

        // A cycle consists of `every` selected date candidates followed by
        // `jump` skipped date candidates.
        const cyclePosition = (candidateIndex - 1) % (every + jump);
        const selected = cyclePosition < every;

        if (!selected) continue;

        const dateString = formatDateOnly(date);

        for (const time of normalizedTimes) {
            if (stopAt !== null && executionIndex >= stopAt) {
                return result;
            }

            if (maxExecutions !== null && executionIndex >= maxExecutions) {
                return result;
            }

            executionIndex += 1;

            result.push({
                occurrence: candidateIndex,
                execution: executionIndex,
                date: dateString,
                time,
                scheduledAt: combineDateAndTime(dateString, time),
                timezone,
            });
        }

        if (maxExecutions !== null && executionIndex >= maxExecutions) {
            return result;
        }
        if (stopAt !== null && executionIndex >= stopAt) {
            return result;
        }
    }

    return result;
}

/**
 * Generate date candidates without expanding times.
 * `maxCandidates` is a safety bound for unbounded recurrences.
 */
export function* iterateCandidateDates(recurringDate, start, end, maxCandidates = 100000) {
    const type = recurringDate.type;
    const startString = formatDateOnly(start);

    if (type === "once") {
        yield start;
        return;
    }

    if (type === "daily") {
        let date = start;
        for (let i = 0; i < maxCandidates; i += 1) {
            if (end && date.getTime() > end.getTime()) return;
            yield date;
            date = addDays(date, 1);
        }
        throw new RangeError(
            `Recurrence exceeded maxCandidates (${maxCandidates}). Provide a limit or end_date.`
        );
    }

    if (type === "weekly") {
        const weekdays = parseIntegerList(recurringDate.value, {
            field: "value",
            min: 0,
            max: 6,
            required: true,
        });

        let date = start;
        let generated = 0;

        while (generated < maxCandidates) {
            if (end && date.getTime() > end.getTime()) return;

            if (weekdays.includes(weekdayMondayFirst(date))) {
                yield date;
                generated += 1;
            }

            date = addDays(date, 1);
        }

        throw new RangeError(
            `Recurrence exceeded maxCandidates (${maxCandidates}). Provide a limit or end_date.`
        );
    }

    if (type === "monthly") {
        const days = recurringDate.value == null || recurringDate.value === ""
            ? [start.getUTCDate()]
            : parseIntegerList(recurringDate.value, {
                field: "value",
                min: 1,
                max: 31,
                required: true,
            });

        let monthOffset = 0;
        let generated = 0;

        while (generated < maxCandidates) {
            const firstOfMonth = new Date(Date.UTC(
                start.getUTCFullYear(),
                start.getUTCMonth() + monthOffset,
                1
            ));

            const year = firstOfMonth.getUTCFullYear();
            const month = firstOfMonth.getUTCMonth();
            const lastDay = daysInMonth(year, month);

            // Multiple requested days can clamp to the same final day
            // (e.g. 30 and 31 in February); Set prevents duplicate dates.
            const dates = [...new Set(days.map(day => Math.min(day, lastDay)))]
                .sort((a, b) => a - b);

            for (const day of dates) {
                const candidate = new Date(Date.UTC(year, month, day));

                if (candidate.getTime() < start.getTime()) continue;
                if (end && candidate.getTime() > end.getTime()) return;

                yield candidate;
                generated += 1;

                if (generated >= maxCandidates) break;
            }

            monthOffset += 1;
        }

        throw new RangeError(
            `Recurrence exceeded maxCandidates (${maxCandidates}). Provide a limit or end_date.`
        );
    }

    if (type === "yearly") {
        let yearOffset = 0;

        for (let i = 0; i < maxCandidates; i += 1) {
            const candidate = addYears(start, yearOffset);

            if (end && candidate.getTime() > end.getTime()) return;

            yield candidate;
            yearOffset += 1;
        }

        throw new RangeError(
            `Recurrence exceeded maxCandidates (${maxCandidates}). Provide a limit or end_date.`
        );
    }

    throw new RangeError(`Unsupported recurrence type: ${type}`);
}

function validateRecurringDate(value) {
    if (!value || typeof value !== "object") {
        throw new TypeError("recurringDate must be an object.");
    }

    const validTypes = ["once", "daily", "weekly", "monthly", "yearly"];
    if (!validTypes.includes(value.type)) {
        throw new RangeError(`Unsupported recurrence type: ${value.type}`);
    }

    parseDateOnly(value.start_date, "start_date");

    const every = Number(value.every ?? 1);
    const jump = Number(value.jump ?? 0);

    if (!Number.isInteger(every) || every < 1) {
        throw new RangeError("every must be an integer greater than or equal to 1.");
    }

    if (!Number.isInteger(jump) || jump < 0) {
        throw new RangeError("jump must be an integer greater than or equal to 0.");
    }

    if (value.stop_at != null) {
        const stopAt = Number(value.stop_at);
        if (!Number.isInteger(stopAt) || stopAt < 1) {
            throw new RangeError("stop_at must be null or a positive integer.");
        }
    }

    if (value.end_date != null) {
        parseDateOnly(value.end_date, "end_date");
    }

    if (value.type === "weekly") {
        parseIntegerList(value.value, {
            field: "value",
            min: 0,
            max: 6,
            required: true,
        });
    }

    if (value.type === "monthly" && value.value != null && value.value !== "") {
        parseIntegerList(value.value, {
            field: "value",
            min: 1,
            max: 31,
            required: true,
        });
    }
}

function parseIntegerList(value, config) {
    const { field, min, max, required } = config;

    if ((value == null || value === "") && !required) return [];
    if (typeof value !== "string") {
        throw new TypeError(`${field} must be a comma-separated string.`);
    }

    const items = value.split(",").map(item => item.trim());

    if (items.some(item => !/^\d+$/.test(item))) {
        throw new RangeError(`${field} contains an invalid integer.`);
    }

    const numbers = items.map(Number);

    if (numbers.some(number =>
        !Number.isInteger(number) || number < min || number > max
    )) {
        throw new RangeError(`${field} values must be between ${min} and ${max}.`);
    }

    return [...new Set(numbers)].sort((a, b) => a - b);
}

function normalizeLimit(value) {
    if (value == null) return null;

    const limit = Number(value);
    if (!Number.isInteger(limit) || limit < 1) {
        throw new RangeError("limit and maxCandidates must be positive integers.");
    }

    return limit;
}

export default {
    generateExecutions,
    iterateCandidateDates,
};
