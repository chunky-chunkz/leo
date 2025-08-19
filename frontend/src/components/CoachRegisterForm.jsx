import { Form } from "react-router-dom"
import Input from "./Input"
import styles from "./RegisterForm.module.css" // Wiederverwendung der bestehenden CSS
import { useState } from "react"
import Button from "./Button"

export default function CoachRegisterForm({ errors = {}, onSubmitSuccess }) {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        birthdate: '',
        city: '',
        team: '',
        specialization: '',
        phone: '',
    })

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
        setFormData({
            ...formData,
            [e.target.name]: value
        })
    }

    return (
        <Form method="post" className={styles.form}>
            <h2 className={styles.formTitle}>COACH REGISTRIEREN</h2>
            <div className={styles.formGrid}>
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
                        type="password"
                        name="password"
                        placeholder="PASSWORT"
                        error={errors.password}
                        value={formData.password}
                        onChange={handleChange}
                    />
                </div>
                <div className={styles.fullWidth}>
                    <Input
                        type="date"
                        name="birthdate"
                        placeholder="GEBURTSDATUM"
                        error={errors.birthdate}
                        value={formData.birthdate}
                        onChange={handleChange}
                    />
                </div>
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
                    name="team"
                    placeholder="TEAM"
                    error={errors.team}
                    value={formData.team}
                    onChange={handleChange}
                />
                <div className={styles.fullWidth}>
                    <Input
                        type="text"
                        name="specialization"
                        placeholder="FACHBEREICH"
                        error={errors.specialization}
                        value={formData.specialization}
                        onChange={handleChange}
                    />
                </div>
                <div className={styles.fullWidth}>
                    <Input
                        type="tel"
                        name="phone"
                        placeholder="TELEFONNUMMER"
                        error={errors.phone}
                        value={formData.phone}
                        onChange={handleChange}
                    />
                </div>
                <div className={styles.buttonWrapper}>
                    <button type="submit" className={styles.continueButton}>
                        COACH REGISTRIEREN
                    </button>
                </div>
            </div>
        </Form>
    )
}