/**
 * Date-only helpers for recurrence calculations.
 *
 * Calendar arithmetic is performed in UTC to avoid daylight-saving changes
 * affecting the sequence of calendar dates. Scheduled wall-clock values are
 * returned without an offset (YYYY-MM-DDTHH:mm); the scheduler must interpret
 * them in the recurrence's configured timezone.
 */

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function parseDateOnly(value, fieldName = "date") {
    if (typeof value !== "string") {
        throw new TypeError(`${fieldName} must be a YYYY-MM-DD string.`);
    }

    const match = DATE_PATTERN.exec(value);
    if (!match) {
        throw new RangeError(`${fieldName} must use YYYY-MM-DD format.`);
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));

    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
    ) {
        throw new RangeError(`${fieldName} is not a valid calendar date.`);
    }

    return date;
}

export function formatDateOnly(date) {
    const year = String(date.getUTCFullYear()).padStart(4, "0");
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function validateTime(value) {
    if (typeof value !== "string" || !TIME_PATTERN.test(value)) {
        throw new RangeError(`Invalid time "${value}". Expected HH:mm.`);
    }

    return value;
}

export function addDays(date, amount) {
    const result = new Date(date.getTime());
    result.setUTCDate(result.getUTCDate() + amount);
    return result;
}

export function addMonths(date, amount) {
    const year = date.getUTCFullYear();
    const monthIndex = date.getUTCMonth() + amount;
    const targetFirst = new Date(Date.UTC(year, monthIndex, 1));
    const lastDay = new Date(Date.UTC(
        targetFirst.getUTCFullYear(),
        targetFirst.getUTCMonth() + 1,
        0
    )).getUTCDate();

    return new Date(Date.UTC(
        targetFirst.getUTCFullYear(),
        targetFirst.getUTCMonth(),
        Math.min(date.getUTCDate(), lastDay)
    ));
}

export function addYears(date, amount) {
    const year = date.getUTCFullYear() + amount;
    const month = date.getUTCMonth();
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    return new Date(Date.UTC(
        year,
        month,
        Math.min(date.getUTCDate(), lastDay)
    ));
}

export function weekdayMondayFirst(date) {
    // JS: Sunday=0. Desired: Monday=0 ... Sunday=6.
    return (date.getUTCDay() + 6) % 7;
}

export function daysInMonth(year, zeroBasedMonth) {
    return new Date(Date.UTC(year, zeroBasedMonth + 1, 0)).getUTCDate();
}

export function combineDateAndTime(dateString, timeString) {
    validateTime(timeString);
    return `${dateString}T${timeString}`;
}
