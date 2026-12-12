function parseLocalDate(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
}

function parseTimeParts(timeStr) {
    const [hh, mm] = (timeStr || "00:00").split(":").map(Number);
    return { hh: hh || 0, mm: mm || 0 };
}

function getDaysInMonth(year, monthIndex) {
    return new Date(year, monthIndex + 1, 0).getDate();
}

// Convierte Date.getDay() (0=Dom..6=Sab) a 0=Lun..6=Dom
function getIsoWeekdayZeroBased(date) {
    return (date.getDay() + 6) % 7;
}

function combineDateAndTime(dateObj, timeStr) {
    const { hh, mm } = parseTimeParts(timeStr);
    return new Date(
        dateObj.getFullYear(),
        dateObj.getMonth(),
        dateObj.getDate(),
        hh,
        mm,
        0,
        0
    );
}

function dateMatchesRule(dateObj, rule, startDateObj) {
    const { recurrence_type, recurrence_value } = rule;

    if (recurrence_type === "once") {
        return (
            dateObj.getFullYear() === startDateObj.getFullYear() &&
            dateObj.getMonth() === startDateObj.getMonth() &&
            dateObj.getDate() === startDateObj.getDate()
        );
    }

    if (recurrence_type === "daily") {
        return true;
    }

    if (recurrence_type === "weekly") {
        const allowedDays = recurrence_value
            ? recurrence_value
                  .split(",")
                  .map((v) => parseInt(v.trim(), 10))
                  .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 6)
            : [getIsoWeekdayZeroBased(startDateObj)];

        return allowedDays.includes(getIsoWeekdayZeroBased(dateObj));
    }

    if (recurrence_type === "monthly") {
        const lastDay = getDaysInMonth(dateObj.getFullYear(), dateObj.getMonth());
        const rawDays = recurrence_value
            ? recurrence_value
                  .split(",")
                  .map((v) => parseInt(v.trim(), 10))
                  .filter((n) => !Number.isNaN(n) && n >= 1 && n <= 31)
            : [startDateObj.getDate()];

        const resolvedDays = new Set(rawDays.map((d) => Math.min(d, lastDay)));
        return resolvedDays.has(dateObj.getDate());
    }

    if (recurrence_type === "yearly") {
        const rawTargets = recurrence_value
            ? recurrence_value.split(",").map((s) => s.trim()).filter(Boolean)
            : [
                  `${String(startDateObj.getDate()).padStart(2, "0")}-${String(
                      startDateObj.getMonth() + 1
                  ).padStart(2, "0")}`,
              ];

        return rawTargets.some((ddmm) => {
            const [dd, mm] = ddmm.split("-").map(Number);
            if (!dd || !mm) return false;
            const targetMonth = mm - 1;
            if (dateObj.getMonth() !== targetMonth) return false;
            const lastDay = getDaysInMonth(dateObj.getFullYear(), targetMonth);
            return dateObj.getDate() === Math.min(dd, lastDay);
        });
    }

    return false;
}

export function computeNextOccurrences(notificationRow, options = {}) {
    const {
        nowMs = Date.now(),
        maxCount = 10,
        maxLookaheadDays = 365,
    } = options;

    if (!notificationRow.recurrence_type) {
        return {
            timestamps: [],
            nextExecutionCount: notificationRow.execution_count || 0,
            nextEvalIndex: notificationRow.eval_index || 0,
            lastScheduledAt: notificationRow.last_scheduled_at || null,
        };
    }

    const times = Array.isArray(notificationRow.times)
        ? [...notificationRow.times]
        : JSON.parse(notificationRow.times || '["00:00"]');

    const sortedTimes = [...new Set(times.filter(Boolean))].sort();
    if (sortedTimes.length === 0) sortedTimes.push("00:00");

    const startDateObj = parseLocalDate(notificationRow.start_date);
    const endDateLimitMs = notificationRow.end_date
        ? new Date(
              parseLocalDate(notificationRow.end_date).setHours(23, 59, 59, 999)
          ).getTime()
        : null;

    const every = Math.max(1, notificationRow.every || 1);
    const jump = Math.max(0, notificationRow.jump || 0);
    const cycleLen = every + jump;
    const stopAt = notificationRow.stop_at ?? null;

    let executionCount = notificationRow.execution_count || 0;
    let evalIndex = notificationRow.eval_index || 0;
    const minTriggerMs = Math.max(
        nowMs,
        notificationRow.last_scheduled_at ? notificationRow.last_scheduled_at + 1 : nowMs
    );

    const cursorStart = new Date(
        Math.max(
            startDateObj.getTime(),
            new Date(new Date(minTriggerMs).setHours(0, 0, 0, 0)).getTime()
        )
    );

    const timestamps = [];
    let lastScheduledAt = notificationRow.last_scheduled_at || null;

    const daysToScan =
        notificationRow.recurrence_type === "once" ? 1 : maxLookaheadDays;

    for (let dayOffset = 0; dayOffset < daysToScan; dayOffset++) {
        if (timestamps.length >= maxCount) break;
        if (stopAt !== null && executionCount >= stopAt) break;

        const currentDate = new Date(cursorStart);
        currentDate.setDate(cursorStart.getDate() + dayOffset);

        if (endDateLimitMs !== null && currentDate.getTime() > endDateLimitMs) {
            break;
        }

        if (!dateMatchesRule(currentDate, notificationRow, startDateObj)) {
            continue;
        }

        for (const timeStr of sortedTimes) {
            if (timestamps.length >= maxCount) break;
            if (stopAt !== null && executionCount >= stopAt) break;

            const candidateDate = combineDateAndTime(currentDate, timeStr);
            const candidateMs = candidateDate.getTime();

            if (endDateLimitMs !== null && candidateMs > endDateLimitMs) {
                break;
            }

            if (candidateMs < minTriggerMs) {
                continue;
            }

            const shouldFire = jump === 0 || evalIndex % cycleLen < every;
            evalIndex += 1;

            if (shouldFire) {
                executionCount += 1;
                timestamps.push(candidateMs);
                lastScheduledAt = candidateMs;
            }
        }
    }

    return {
        timestamps,
        nextExecutionCount: executionCount,
        nextEvalIndex: evalIndex,
        lastScheduledAt,
    };
}
