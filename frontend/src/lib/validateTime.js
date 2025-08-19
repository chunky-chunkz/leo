export function validateTime(timeEntry) {    
    const errors = {
        startDay: "",
        startLunch: "",
        finishLunch: "",
        finishDay: "",
        date: "",
        comment: "",
        absenceType: "",
        absenceDuration: "",
        absenceHours: "",
        absenceUnit: "",
        absenceMinutes: ""
    }

    let isValid = true

    // Required date validation for all entries
    if (!timeEntry.date) {
        errors.date = "Bitte wähle ein Datum aus"
        isValid = false
    }

    if (timeEntry.isAbsence === true) {
        // Validate absence fields
        if (!timeEntry.absenceType) {
            errors.absenceType = "Bitte wähle eine Art der Abwesenheit"
            isValid = false
        }

        if (timeEntry.absenceMinutes !== null && (timeEntry.absenceMinutes < 0 || timeEntry.absenceMinutes > 1440)) {
            errors.absenceMinutes = "Abwesenheitszeit muss zwischen 0 und 1440 Minuten liegen"
            isValid = false
        }

        if (!timeEntry.absenceUnit) {
            errors.absenceUnit = "Bitte wähle die Einheit der Abwesenheit"
            isValid = false
        }

        if (timeEntry.absenceUnit === 'days' && !timeEntry.absenceDuration) {
            errors.absenceDuration = "Bitte wähle die Dauer der Abwesenheit in Tagen"
            isValid = false
        }

        if (timeEntry.absenceUnit === 'hours' && !timeEntry.absenceHours) {
            errors.absenceHours = "Bitte wähle die Dauer der Abwesenheit in Stunden"
            isValid = false
        }
    } else {
        // Validate time fields for regular entries
        if (!timeEntry.startDay) {
            errors.startDay = "Bitte gib eine Startzeit ein"
            isValid = false
        }

        if (!timeEntry.startLunch) {
            errors.startLunch = "Bitte gib eine Pausenstart-Zeit ein"
            isValid = false
        }

        if (!timeEntry.finishLunch) {
            errors.finishLunch = "Bitte gib eine Pausenend-Zeit ein"
            isValid = false
        }        if (!timeEntry.finishDay) {
            errors.finishDay = "Bitte gib eine Endzeit ein"
            isValid = false
        }

        // Time sequence validation removed - allowing any time sequence
    }    // Comment length validation for all entries
    if (timeEntry.comment && timeEntry.comment.length > 200) {
        errors.comment = "Kommentar darf nicht länger als 200 Zeichen sein"
        isValid = false
    }

    return { errors, isValid }
}