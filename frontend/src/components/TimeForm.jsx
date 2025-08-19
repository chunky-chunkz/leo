import { Form, useActionData } from "react-router-dom"
import { useState, useEffect } from "react"
import Input from "./Input"
import Button from "./Button"
import ButtonGroup from "./ButtonGroup"
import styles from "./TimeForm.module.css"
import { calculateWorkHours } from "@/lib/calculateWorkHours"

const ABSENCE_TYPES = {
    Gesundheit: [
        'Arzt / Zahnarzt',
        'Berufsunfall',
        'Krankheit',
        'Nichtberufsunfall'
    ],
    Ausbildung: [
        'Aus-/Weiterbildung',
        'Schule'
    ],
    Persönlich: [
        'Familienereignis',
        'Ferien',
        'Militär / Zivildienst',
        'Mutter- / Vaterschaftsurlaub',
        'Umzug'
    ],
    Geschäftlich: [
        'Geschäftliche Abwesenheit',
        'Junior Power'
    ]
}

export default function TimeForm({ timeEntry = {}, errors = {}, onCancel }) {
    const actionData = useActionData();
    const [isEditMode, setIsEditMode] = useState(!timeEntry.id); // Start in edit mode when creating new entry
    
    // Debugging output
    console.log("TimeForm received timeEntry with ID:", timeEntry.id);
    
    const [formValues, setFormValues] = useState({
        startDay: timeEntry.startDay || "",
        startLunch: timeEntry.startLunch || "",
        finishLunch: timeEntry.finishLunch || "",
        finishDay: timeEntry.finishDay || "",
        date: timeEntry.date || new Date().toISOString().split('T')[0],
        comment: timeEntry.comment || "",
        isAbsence: timeEntry.isAbsence || false,
        absenceType: timeEntry.absenceType || "",
        absenceDuration: timeEntry.absenceDuration || "1",
        absenceUnit: timeEntry.absenceUnit || "days",
        absenceHours: timeEntry.absenceHours || "1",
        absenceMinutes: timeEntry.absenceMinutes || null,
        id: timeEntry.id || ""
    });

    // Update form when timeEntry changes (e.g., from bar click)
    useEffect(() => {
        setFormValues(prev => ({
            ...prev,
            date: timeEntry.date || new Date().toISOString().split('T')[0],
            startDay: timeEntry.startDay || "",
            startLunch: timeEntry.startLunch || "",
            finishLunch: timeEntry.finishLunch || "",
            finishDay: timeEntry.finishDay || "",
            comment: timeEntry.comment || "",
            isAbsence: timeEntry.isAbsence || false,
            absenceType: timeEntry.absenceType || "",
            absenceDuration: timeEntry.absenceDuration || "1",
            absenceUnit: timeEntry.absenceUnit || "days",
            absenceHours: timeEntry.absenceHours || "1",
            absenceMinutes: timeEntry.absenceMinutes || null,
            id: timeEntry.id || ""
        }));
        
        // Reset to view mode when selecting an existing entry
        if (timeEntry.id) {
            setIsEditMode(false);
        } else {
            setIsEditMode(true);
        }
    }, [timeEntry]);

    // Reset form when submission is successful
    useEffect(() => {
        if (actionData && !actionData._error && !Object.keys(actionData).length) {
            setFormValues({
                startDay: "",
                startLunch: "",
                finishLunch: "",
                finishDay: "",
                date: new Date().toISOString().split('T')[0],
                comment: "",
                isAbsence: false,
                absenceType: "",
                absenceDuration: "1",
                absenceUnit: "days",
                absenceHours: "1",
                absenceMinutes: null,
                id: ""
            });
        }
    }, [actionData]);
    
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormValues(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
            // Clear time fields if switching to absence
            ...(name === 'isAbsence' && checked ? {
                startDay: "",
                startLunch: "",
                finishLunch: "",
                finishDay: "",
                absenceMinutes: prev.absenceUnit === 'days' ? 
                    prev.absenceDuration * 492 : // 8h 12min (492 minutes) per day
                    prev.absenceHours * 60 // Convert hours to minutes
            } : {}),
            // Update absenceMinutes when absenceUnit or duration changes
            ...(name === 'absenceUnit' ? {
                absenceMinutes: value === 'days' ? 
                    prev.absenceDuration * 492 : // 8h 12min (492 minutes) per day
                    prev.absenceHours * 60 // Convert hours to minutes
            } : {}),
            ...(name === 'absenceDuration' && prev.absenceUnit === 'days' ? {
                absenceMinutes: Number(value) * 492 // 8h 12min (492 minutes) per day
            } : {}),
            ...(name === 'absenceHours' && prev.absenceUnit === 'hours' ? {
                absenceMinutes: Number(value) * 60
            } : {})
        }));
    };

    // Calculate work hours when time values change
    const workHours = calculateWorkHours(
        formValues.startDay,
        formValues.startLunch,
        formValues.finishLunch,
        formValues.finishDay,
        formValues.isAbsence,
        formValues.absenceUnit,
        formValues.absenceDuration,
        formValues.absenceHours
    );
      
    // Use PUT for updates, POST for new entries
    const formMethod = timeEntry.id ? "put" : "post";
    
    return (
        <div>
            <Form 
                method={formMethod} 
                className={styles.timeForm}
            >
                <div className={styles.dateGroup}>
                    <Input
                        type="date"
                        name="date"
                        value={formValues.date}
                        error={errors.date}
                        onChange={handleChange}
                        disabled={!isEditMode}
                    />
                </div>
                
                <div className={styles.absenceSwitch}>
                    <label>
                        <span>Abwesenheit</span>
                        <input
                            type="checkbox"
                            name="isAbsence" 
                            checked={formValues.isAbsence}
                            onChange={handleChange}
                            // We handle this via a hidden input now to ensure consistency
                            disabled={!isEditMode}
                        />
                    </label>
                </div>

                {formValues.isAbsence ? (
                    <>
                        <div className={styles.formGroup}>
                            <label htmlFor="absenceType">Art der Abwesenheit</label>
                            <select
                                id="absenceType"
                                name="absenceType"
                                value={formValues.absenceType}
                                onChange={handleChange}
                                className={styles.select}
                                required
                                disabled={!isEditMode}
                            >
                                <option value="">Auswählen...</option>
                                {Object.entries(ABSENCE_TYPES).map(([category, types]) => (
                                    <optgroup key={category} label={category}>
                                        {types.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>
                            {errors.absenceType && <span className={styles.error}>{errors.absenceType}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="absenceUnit">Einheit</label>
                            <select
                                id="absenceUnit"
                                name="absenceUnit"
                                value={formValues.absenceUnit}
                                onChange={handleChange}
                                className={styles.select}
                                required
                                disabled={!isEditMode}
                            >
                                <option value="days">Tage</option>
                                <option value="hours">Stunden</option>
                            </select>
                        </div>

                        <div className={styles.formGroup}>
                            {formValues.absenceUnit === 'days' ? (
                                <>
                                    <label htmlFor="absenceDuration">Dauer (Tage)</label>
                                    <select
                                        id="absenceDuration"
                                        name="absenceDuration"
                                        value={formValues.absenceDuration}
                                        onChange={handleChange}
                                        className={styles.select}
                                        required
                                    >
                                        {[1, 2, 3, 4, 5].map(days => (
                                            <option key={days} value={days}>{days} {days === 1 ? 'Tag' : 'Tage'}</option>
                                        ))}
                                    </select>
                                </>
                            ) : (
                                <>
                                    <label htmlFor="absenceHours">Dauer (Stunden)</label>
                                    <select
                                        id="absenceHours"
                                        name="absenceHours"
                                        value={formValues.absenceHours}
                                        onChange={handleChange}
                                        className={styles.select}
                                        required
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map(hours => (
                                            <option key={hours} value={hours}>{hours} {hours === 1 ? 'Stunde' : 'Stunden'}</option>
                                        ))}
                                    </select>
                                </>
                            )}
                            {errors.absenceDuration && <span className={styles.error}>{errors.absenceDuration}</span>}
                            {errors.absenceHours && <span className={styles.error}>{errors.absenceHours}</span>}
                        </div>
                    </>
                ) : (
                    <div className={styles.timeGrid}>
                        <Input
                            type="time"
                            name="startDay"
                            label="Arbeitsbeginn"
                            value={formValues.startDay}
                            error={errors.startDay}
                            onChange={handleChange}
                            disabled={!isEditMode}
                        />
                        <Input
                            type="time"
                            name="startLunch"
                            label="Pausenbeginn"
                            value={formValues.startLunch}
                            error={errors.startLunch}
                            onChange={handleChange}
                            disabled={!isEditMode}
                        />
                        <Input
                            type="time"
                            name="finishLunch"
                            label="Pausenende"
                            value={formValues.finishLunch}
                            error={errors.finishLunch}
                            onChange={handleChange}
                            disabled={!isEditMode}
                        />
                        <Input
                            type="time"
                            name="finishDay"
                            label="Arbeitsende"
                            value={formValues.finishDay}
                            error={errors.finishDay}
                            onChange={handleChange}
                            disabled={!isEditMode}
                        />
                    </div>
                )}

                <div className={styles.formGroup}>
                    <label htmlFor="comment">Kommentar</label>
                    <textarea
                        id="comment"
                        name="comment"
                        value={formValues.comment}
                        onChange={handleChange}
                        className={styles.textarea}
                        disabled={!isEditMode}
                    />
                </div>
                
                <input type="hidden" name="id" value={formValues.id} />
                {/* Always include isAbsence flag */}
                <input
                    type="hidden"
                    name="isAbsence"
                    value={formValues.isAbsence ? 'true' : 'false'}
                />
                
                {/* Include absenceMinutes when in absence mode */}
                {formValues.isAbsence && (
                    <>
                        <input type="hidden" name="absenceMinutes" value={formValues.absenceMinutes || 0} />
                        <input type="hidden" name="absenceType" value={formValues.absenceType || ''} />
                    </>
                )}

                <div className={styles.buttonWrapper}>
                    {isEditMode ? (
                        // Im Bearbeitungsmodus: Zeige Submit-Button
                        <ButtonGroup>
                            <Button type="submit">
                                {timeEntry.id ? "Aktualisieren" : "Erfassen"}
                            </Button>
                            
                            {/* Zeige Abbrechen-Button im Bearbeitungsmodus */}
                            {timeEntry.id && (
                                <Button type="button" secondary onClick={() => setIsEditMode(false)}>
                                    Abbrechen
                                </Button>
                            )}
                        </ButtonGroup>
                    ) : (
                        // Im Ansichtsmodus: Zeige Bearbeiten-Button
                        <Button type="button" onClick={() => setIsEditMode(true)}>
                            Bearbeiten
                        </Button>
                    )}
                    
                    {/* Externer Abbrechen-Button (falls vorhanden) */}
                    {onCancel && (
                        <Button type="button" secondary onClick={onCancel}>
                            Abbrechen
                        </Button>
                    )}
                </div>
            </Form>
            
            {/* Löschen-Button außerhalb des Hauptformulars */}
            {timeEntry.id && (
                <div style={{ marginTop: '10px' }}>
                    <Form method="delete" action="/time">
                        <input type="hidden" name="timeEntryId" value={timeEntry.id} />
                        <Button type="submit" secondary>Löschen</Button>
                    </Form>
                </div>
            )}
        </div>
    );
}