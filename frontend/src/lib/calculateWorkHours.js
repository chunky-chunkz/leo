function timeToMinutes(timeStr) {
    if (!timeStr) return 0
    const [hours, minutes] = timeStr.split(':').map(Number)
    return hours * 60 + minutes
}

export function calculateWorkHours(startDay, startLunch, finishLunch, finishDay, isAbsence, absenceUnit, absenceDuration, absenceHours) {    // Handle absence time
    if (isAbsence) {
        if (absenceUnit === 'days') {
            // A day is counted as 8h 12min (492 minutes)
            const TARGET_MINUTES = 492; // 8 hours and 12 minutes
            const totalMinutes = Number(absenceDuration) * TARGET_MINUTES
            const hours = Math.floor(totalMinutes / 60)
            const minutes = totalMinutes % 60
            return {
                totalMinutes,
                formatted: `${hours}h ${minutes}min`
            }
        } else if (absenceUnit === 'hours') {
            const totalMinutes = Number(absenceHours) * 60
            const hours = Math.floor(totalMinutes / 60)
            const minutes = totalMinutes % 60
            return {
                totalMinutes,
                formatted: `${hours}h ${minutes}min`
            }
        }
        return null
    }

    // Handle regular working time
    if (!startDay || !startLunch || !finishLunch || !finishDay) {
        return null
    }

    // Convert all times to minutes since midnight
    const startDayMinutes = timeToMinutes(startDay)
    const startLunchMinutes = timeToMinutes(startLunch)
    const finishLunchMinutes = timeToMinutes(finishLunch)
    const finishDayMinutes = timeToMinutes(finishDay)

    // Calculate morning work time and afternoon work time
    const morningMinutes = startLunchMinutes - startDayMinutes
    const afternoonMinutes = finishDayMinutes - finishLunchMinutes

    // Calculate total minutes
    const totalMinutes = morningMinutes + afternoonMinutes

    // Format for display
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    const formatted = `${hours}h ${minutes}min`

    return {
        morningMinutes,
        afternoonMinutes,
        totalMinutes,
        formatted
    }
}