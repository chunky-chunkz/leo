export function validateRegistration(registration) {
    const errors = {
        email: "",
        username: "",
        password: "",
        firstName: "",
        lastName: "",
        company: "",
        postnumber: "",
        city: "",
        schoolClass: "",
        birthdate: "",
    }

    let isValid = true

    // Add default empty strings for text fields
    const user = {
        email: registration.email || "",
        username: registration.username || "",
        password: registration.password || "",
        firstName: registration.firstName || "",
        lastName: registration.lastName || "",
        company: registration.company || "",
        postnumber: registration.postnumber || "",
        city: registration.city || "",
        schoolClass: registration.schoolClass || "",
        birthdate: registration.birthdate || "",
    }

    if (user.email.trim().length === 0 || !user.email.includes("@")) {
        errors.email = "E-Mail darf nicht leer sein und muss eine gültige E-Mail Adresse sein"
        isValid = false
    }

    if (user.username.trim().length === 0) {
        errors.username = "Benutzername darf nicht leer sein"
        isValid = false
    }

    if (user.password.trim().length === 0 || user.password.length < 8) {
        errors.password = "Passwort darf nicht leer sein und muss mindestens 8 Zeichen lang sein"
        isValid = false
    }

    if (user.firstName.trim().length === 0) {
        errors.firstName = "Vorname darf nicht leer sein"
        isValid = false
    }

    if (user.lastName.trim().length === 0) {
        errors.lastName = "Nachname darf nicht leer sein"
        isValid = false
    }

    if (user.company.trim().length === 0) {
        errors.company = "Lehrfirma darf nicht leer sein"
        isValid = false
    }

    if (user.postnumber.trim().length === 0 || user.postnumber.length < 4) {
        errors.postnumber = "Postleitzahl muss mindestens 4 Zeichen lang sein"
        isValid = false
    }

    if (user.city.trim().length === 0) {
        errors.city = "Stadt darf nicht leer sein"
        isValid = false
    }

    if (user.schoolClass.trim().length === 0) {
        errors.schoolClass = "Schulklasse darf nicht leer sein"
        isValid = false
    }

    if (!user.birthdate) {
        errors.birthdate = "Geburtsdatum darf nicht leer sein"
        isValid = false
    }

    return { errors, isValid }
}
