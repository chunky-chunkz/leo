import { Form, Link } from "react-router-dom"
import Input from "./Input"
import styles from "./RegisterForm.module.css"
import { useState } from "react"

export default function RegisterForm({ errors = {}, onCancel }) {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        company: '',
        password: '',
        postnumber: '',
        city: '',
        schoolClass: '',
        birthdate: '',
        bms: false
    })

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
        console.log('=== FORM FIELD CHANGE ===');
        console.log(`Field: ${e.target.name}, Value: ${value}, Type: ${e.target.type}`);
        
        setFormData({
            ...formData,
            [e.target.name]: value
        })
          console.log('Updated form data:', {
            ...formData,
            [e.target.name]: value,
        });
    }

    const handleSubmit = (e) => {
        console.log('=== FORM SUBMIT START ===');
        console.log('Form data on submit:', formData);
        console.log('All form data fields:');
        Object.entries(formData).forEach(([key, value]) => {
            console.log(`  ${key}: ${value} (${typeof value})`);
        });
        console.log('=== FORM SUBMIT END ===');
    }

    return (
        <Form method="post" className={styles.form} onSubmit={handleSubmit}>
            <h2 className={styles.formTitle}>REGISTRIEREN</h2>
            <div className={styles.formGrid}>
                <Input
                    type="text"
                    name="firstName"
                    placeholder="VORNAME"
                    error={errors.firstName}
                    value={formData.firstName}
                    onChange={handleChange}
                />
                <Input
                    type="text"
                    name="lastName"
                    placeholder="NACHNAME"
                    error={errors.lastName}
                    value={formData.lastName}
                    onChange={handleChange}
                />
                <div className={styles.fullWidth}>
                    <Input
                        type="text"
                        name="username"
                        placeholder="BENUTZERNAME"
                        error={errors.username}
                        value={formData.username}
                        onChange={handleChange}
                    />
                </div>
                <div className={styles.fullWidth}>
                    <Input
                        type="email"
                        name="email"
                        placeholder="E-MAIL"
                        error={errors.email}
                        value={formData.email}
                        onChange={handleChange}
                    />
                </div>
                <div className={styles.fullWidth}>
                    <Input
                        type="text"
                        name="company"
                        placeholder="FIRMA"
                        error={errors.company}
                        value={formData.company}
                        onChange={handleChange}
                    />
                </div>
                <div className={styles.fullWidth}>
                    <Input
                        type="password"
                        name="password"
                        placeholder="PASSWORT"
                        error={errors.password}
                        value={formData.password}
                        onChange={handleChange}
                    />
                </div>
                <Input
                    type="text"
                    name="postnumber"
                    placeholder="PLZ"
                    error={errors.postnumber}
                    value={formData.postnumber}
                    onChange={handleChange}
                />
                <Input
                    type="text"
                    name="city"
                    placeholder="ORT"
                    error={errors.city}
                    value={formData.city}
                    onChange={handleChange}
                />
                <Input
                    type="text"
                    name="schoolClass"
                    placeholder="KLASSE"
                    error={errors.schoolClass}
                    value={formData.schoolClass}
                    onChange={handleChange}
                />
                <Input
                    type="date"
                    name="birthdate"
                    placeholder="GEBURTSTAG"
                    error={errors.birthdate}
                    value={formData.birthdate}
                    onChange={handleChange}
                />
                <div className={styles.bmsWrapper}>
                    <label className={styles.toggleSwitch}>
                        <span className={styles.toggleLabel}>BMS (Berufsmaturitätsschule)</span>
                        <input
                            type="checkbox"
                            name="bms"
                            checked={formData.bms}
                            onChange={handleChange}
                        />
                        <span className={styles.slider}></span>
                    </label>
                </div>
                <div className={styles.buttonWrapper}>
                    <button type="submit" className={styles.continueButton}>
                        REGISTRIEREN
                    </button>
                </div>
            </div>
            <div className={styles.loginLink}>
                <span>Bereits registriert?</span>
                <Link to="/login">ANMELDEN</Link>
            </div>
        </Form>
    )
}