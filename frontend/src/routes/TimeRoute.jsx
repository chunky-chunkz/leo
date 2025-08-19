// filepath: c:\Development\projects\leo\frontend\src\routes\TimeRoute.jsx
import { useNavigate, useActionData, useLoaderData, redirect, useRouteError, Link } from "react-router-dom"
import { useState, useEffect } from "react"
import TimeForm from "@/components/TimeForm"
import TimeList from "@/components/TimeList"
import WorkSummary from "@/components/WorkSummary"
import { validateTime } from "@/lib/validateTime"
import { calculateWorkHours } from "@/lib/calculateWorkHours"
import styles from "./TimeRoute.module.css"
import { getSession } from "@/lib/session"

const TARGET_MINUTES = 492 // 8 hours and 12 minutes in minutes (8 * 60 + 12 = 492)

function formatWorkTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return `${hours}h ${minutes}min`
}

function formatTime(time) {
    if (!time) return '';
    // If time is already in HH:mm format, return it
    if (time.includes(':')) return time.substring(0, 5);
    // Otherwise format it
    const [hours, minutes] = [Math.floor(time / 60), time % 60];
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate()
}

function groupEntriesByMonth(entries) {
    const grouped = entries.reduce((acc, entry) => {
        const date = new Date(entry.date)
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        
        if (!acc[key]) {
            acc[key] = {
                entries: [],
                totalWorkMinutes: 0,
                totalAbsenceMinutes: 0
            }
        }
        
        acc[key].entries.push(entry)
        acc[key].totalWorkMinutes += entry.totalWorkMinutes || 0
        acc[key].totalAbsenceMinutes += entry.absenceMinutes || 0
        
        return acc
    }, {})

    return Object.entries(grouped)
        .sort((a, b) => b[0].localeCompare(a[0])) // Sort by date, newest first
        .map(([month, data]) => ({
            month,
            ...data
        }))
}

function formatMonthYear(monthKey) {
    const [year, month] = monthKey.split('-')
    const date = new Date(Number(year), Number(month) - 1)
    return date.toLocaleDateString('de-CH', { month: 'long', year: 'numeric' })
}

function DayBars({ entries, month, onDayClick, selectedDate }) {
    const [year, monthNum] = month.split('-')
    const daysInMonth = getDaysInMonth(Number(year), Number(monthNum))
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
    const entriesByDay = entries.reduce((acc, entry) => {
        const day = new Date(entry.date).getDate()
        if (!acc[day]) acc[day] = []
        acc[day].push(entry)
        return acc
    }, {})

    const dateToMinutes = entries.reduce((acc, entry) => {
        const day = new Date(entry.date).getDate()
        if (!acc[day]) acc[day] = { total: 0, absence: 0 }
        acc[day].total = (acc[day].total || 0) + (entry.totalWorkMinutes || 0)
        acc[day].absence = (acc[day].absence || 0) + (entry.absenceMinutes || 0)
        return acc
    }, {})

    const SCALE_MINUTES = 720 // 12 Stunden

    return (
        <div className={styles.barChart}>
            <div 
                className={styles.targetLine} 
                style={{ bottom: `${(TARGET_MINUTES / SCALE_MINUTES) * 100}%` }}
                title="Sollzeit: 8h 12min"
            />            <div className={styles.legend}>
            
            </div>
            {days.map(day => {
                const dayData = dateToMinutes[day] || { total: 0, absence: 0 }
                const formattedDate = `${year}-${monthNum.padStart(2, '0')}-${String(day).padStart(2, '0')}`
                const date = new Date(Number(year), Number(monthNum) - 1, day)
                const isWeekend = [0, 6].includes(date.getDay())
                const dayEntries = entriesByDay[day] || []
                const isSelected = selectedDate === formattedDate
                const isEmpty = dayData.total === 0
                const hasAbsence = dayData.absence > 0

                return (
                    <div 
                        key={day}
                        className={styles.barColumn}
                        onClick={() => onDayClick(formattedDate)}
                    >
                        <div
                            className={`${styles.bar} ${isSelected ? styles.selected : ''} ${isEmpty ? styles.empty : ''} ${hasAbsence ? styles.hasAbsence : ''}`}                            style={{
                                height: isEmpty ? '8px' : `${(dayData.total / SCALE_MINUTES) * 100}%`,
                                backgroundColor: hasAbsence ? '#9ca3af' : '#6b7280'
                            }}
                            data-weekend={isWeekend}
                        >
                            {dayData.total > 0 && (
                                <span className={styles.barTime}>
                                    {formatWorkTime(dayData.total)}
                                </span>
                            )}
                            {dayEntries.length > 0 && (
                                <div className={styles.tooltip}>
                                    <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
                                        {date.toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long' })}
                                    </div>
                                    {dayEntries.map((entry, index) => (
                                        <div key={index} style={{ marginBottom: '0.25rem' }}>
                                            {entry.isAbsence ? (
                                                `Abwesenheit: ${formatWorkTime(entry.absenceMinutes)}`
                                            ) : (
                                                `${formatTime(entry.startDay)} - ${formatTime(entry.finishDay)} (${formatWorkTime(entry.totalWorkMinutes)})`
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <span className={styles.barLabel}>{day}</span>
                    </div>
                )
            })}
        </div>
    )
}

function ErrorBoundary() {
    const error = useRouteError()
    const message = error.message === "Keine Studenten-ID gefunden" 
        ? "Du musst als Student angemeldet sein, um Zeiten zu erfassen."
        : error.message || "Ein unerwarteter Fehler ist aufgetreten."
    
    return (
        <div className={styles.error}>
            <h2>Zeit-Erfassung nicht möglich</h2>
            <p>{message}</p>
            <Link to="/login">Zur Anmeldung</Link>
        </div>
    )
}

export async function loader() {
    const session = getSession()
    if (!session?.user) {
        return redirect("/login")
    }
    
    if (session.user.role !== 'STUDENT') {
        throw new Error("Nur Studenten können Zeiten erfassen")
    }
    
    if (!session.user.studentId) {
        throw new Error("Keine Studenten-ID gefunden")
    }

    try {
        const response = await fetch(`http://localhost:8080/times/student/${session.user.studentId}`, {
            headers: {
                'Authorization': `Bearer ${session.token}`,
                'Content-Type': 'application/json'
            }
        })

        if (!response.ok) {
            if (response.status === 401) {
                localStorage.removeItem("session")
                throw new Error("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.")
            }
            if (response.status === 404) {
                return { user: session.user, timeEntries: [] }
            }
            const error = await response.json()
            throw new Error(error.message || "Fehler beim Laden der Zeiten.")
        }

        const timeEntries = await response.json()
        return { 
            user: session.user, 
            timeEntries: Array.isArray(timeEntries) ? timeEntries : [] 
        }
    } catch (error) {
        if (error.message.includes("abgelaufen")) {
            throw error
        }
        console.error('Error fetching time entries:', error)
        throw new Error("Die Zeiten konnten nicht geladen werden. Bitte versuche es später erneut.")
    }
}

export async function action({ request }) {
    const session = getSession()
    if (!session?.token) {
        return redirect("/login")
    }
      // Handle DELETE requests
    if (request.method === 'DELETE') {
        const formData = await request.formData()
        const timeEntryId = formData.get('timeEntryId')
        
        // Überprüfe, ob ID vorhanden ist
        if (!timeEntryId) {
            console.error('Keine ID zum Löschen gefunden');
            return { _error: "Keine ID zum Löschen gefunden" };
        }
        
        console.log('Lösche Eintrag mit ID:', timeEntryId);
        
        try {            const response = await fetch(`http://localhost:8080/times/${timeEntryId}`, {
                method: 'DELETE',
                headers: {
                    "Authorization": `Bearer ${session.token}`
                }
            });
            
            if (!response.ok) {
                console.error(`Fehler beim Löschen: HTTP ${response.status}`);
                try {
                    const errorData = await response.json();
                    console.error('Server error response:', errorData);
                    return { _error: errorData.message || "Zeit-Eintrag konnte nicht gelöscht werden" };
                } catch (e) {
                    return { _error: `Zeit-Eintrag konnte nicht gelöscht werden (Status: ${response.status})` };
                }
            }

            console.log('Löschvorgang erfolgreich');
            return redirect("/time")
        } catch (error) {
            console.error('Error deleting time entry:', error)
            return { _error: "Zeit-Eintrag konnte nicht gelöscht werden" }
        }
    }
    
    // Handle POST/PUT requests
    const formData = await request.formData()
    const timeEntry = Object.fromEntries(formData)

    // Convert checkbox values to boolean
    timeEntry.isAbsence = timeEntry.isAbsence === 'true'
    
    // Validate form data
    const { errors, isValid } = validateTime(timeEntry)
    if (!isValid) {
        return errors
    }
    
    // Add student ID to the request
    if (!session.user.studentId) {
        return { _error: "Keine Studenten-ID gefunden" }
    }
    timeEntry.studentId = session.user.studentId
      // Handle absence entry separately
    if (timeEntry.isAbsence) {
        try {
            console.log("Processing absence entry:", timeEntry);
            
            // Calculate absence minutes
            const absenceMinutes = timeEntry.absenceMinutes ? 
                Number(timeEntry.absenceMinutes) : 
                timeEntry.absenceUnit === 'days' 
                    ? Number(timeEntry.absenceDuration) * TARGET_MINUTES 
                    : Number(timeEntry.absenceHours) * 60;
            
            let response;            if (timeEntry.id) {
                // For updating existing entries with absence, first fetch the current entry
                // to preserve existing work times
                try {
                    const existingResponse = await fetch(`http://localhost:8080/times/${timeEntry.id}`, {
                        headers: {
                            "Authorization": `Bearer ${session.token}`
                        }
                    });
                    
                    if (!existingResponse.ok) {
                        throw new Error("Failed to fetch existing time entry");
                    }
                    
                    const existingEntry = await existingResponse.json();
                    
                    // Preserve existing work times and add absence
                    const absenceData = {
                        studentId: parseInt(timeEntry.studentId),
                        date: timeEntry.date,
                        startDay: existingEntry.startDay || "00:00:00",
                        startLunch: existingEntry.startLunch || "00:00:00", 
                        finishLunch: existingEntry.finishLunch || "00:00:00",
                        finishDay: existingEntry.finishDay || "00:00:00",
                        absenceMinutes: absenceMinutes,
                        comment: `[${timeEntry.absenceType}] ${timeEntry.comment || existingEntry.comment || ""}`
                    };
                    
                    console.log(`Updating absence: ${absenceMinutes} minutes, preserving work times`);
                    
                    response = await fetch(`http://localhost:8080/times/${timeEntry.id}`, {
                        method: 'PUT',
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${session.token}`
                        },
                        body: JSON.stringify(absenceData)
                    });
                    
                } catch (fetchError) {
                    console.error('Error fetching existing entry:', fetchError);
                    return { _error: "Fehler beim Abrufen des bestehenden Zeiteintrags" };
                }
                
                if (!response.ok) {
                    let errorMessage = "Abwesenheit konnte nicht aktualisiert werden";
                    try {
                        const errorData = await response.json();
                        console.error('Server error response for absence update:', errorData);
                        
                        // Check for specific validation errors
                        if (errorData.date) {
                            return { date: errorData.date };
                        }
                        
                        errorMessage = errorData.message || errorMessage;
                    } catch (e) {
                        console.error('Error parsing server response for absence update:', e);
                    }
                    return { _error: errorMessage };
                }} else {
                // For new absences, use the regular /times endpoint with proper absence data
                const absenceData = {
                    studentId: parseInt(timeEntry.studentId),
                    date: timeEntry.date,
                    startDay: "00:00:00",
                    startLunch: "00:00:00", 
                    finishLunch: "00:00:00",
                    finishDay: "00:00:00",
                    absenceMinutes: absenceMinutes,
                    comment: `[${timeEntry.absenceType}] ${timeEntry.comment || ""}`
                };
                
                console.log(`Creating new absence: ${absenceMinutes} minutes`);
                
                response = await fetch('http://localhost:8080/times', {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${session.token}`
                    },
                    body: JSON.stringify(absenceData)
                });if (!response.ok) {
                    let errorMessage = "Abwesenheit konnte nicht gespeichert werden";
                    try {
                        const errorData = await response.json();
                        console.error('Server error response for absence:', errorData);
                        
                        // Check for specific validation errors
                        if (errorData.date) {
                            return { date: errorData.date };
                        }
                        
                        // Check for time field validation errors
                        const timeErrors = {};
                        ['startDay', 'startLunch', 'finishLunch', 'finishDay'].forEach(field => {
                            if (errorData[field]) {
                                timeErrors[field] = errorData[field];
                            }
                        });
                        
                        // If there are time field errors, it means we failed to fetch or set the times properly
                        if (Object.keys(timeErrors).length > 0) {
                            console.error('Time field validation errors:', timeErrors);
                            errorMessage = "Fehler bei Zeiten: Bitte erneut versuchen";
                        } else {
                            errorMessage = errorData.message || errorMessage;
                        }
                    } catch (e) {
                        console.error('Error parsing server response for absence:', e);
                    }
                    return { _error: errorMessage };
                }
            }
            
            return redirect("/time");
        } catch (error) {
            console.error('Error saving absence entry:', error);
            return { _error: "Abwesenheit konnte nicht gespeichert werden" };
        }
    }

    // Regular time entry (not absence)
    // Format times for the backend (HH:mm:ss)
    const timeFields = ['startDay', 'startLunch', 'finishLunch', 'finishDay'];
    timeFields.forEach(field => {
        if (timeEntry[field]) {
            // Ensure the time is in HH:mm format first
            const time = timeEntry[field].includes(':') ? timeEntry[field] : `${timeEntry[field]}:00`;
            // Then add seconds if needed
            timeEntry[field] = time.length === 5 ? `${time}:00` : time;
        }
    });

    // Determine if this is a create or update operation
    const method = request.method.toUpperCase();
    const isUpdate = method === 'PUT';
    const url = isUpdate 
        ? `http://localhost:8080/times/${timeEntry.id}`
        : 'http://localhost:8080/times';

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${session.token}`
            },
            body: JSON.stringify(timeEntry)
        });

        if (!response.ok) {
            let errorMessage = "Zeit-Eintrag konnte nicht gespeichert werden";
            try {
                const errorData = await response.json();
                if (errorData.date) {
                    return { date: errorData.date };
                }
                console.error('Server error response:', errorData);
                errorMessage = errorData.message || errorMessage;
            } catch (e) {
                console.error('Error parsing server response:', e);
            }
            return { _error: errorMessage };
        }

        return redirect("/time");
    } catch (error) {
        console.error('Error saving time entry:', error);
        return {
            _error: isUpdate 
                ? "Zeit-Eintrag konnte nicht aktualisiert werden" 
                : "Zeit-Eintrag konnte nicht erstellt werden"
        };
    }
}

export default function TimeRoute() {
    const errors = useActionData();
    const { user, timeEntries = [] } = useLoaderData();
    const navigate = useNavigate();
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    
    // Create selectedMonthKey from selectedDate
    const selectedMonthKey = selectedDate.substring(0, 7); // Gets YYYY-MM from the full date
    
    const handleDayClick = (date) => {
        setSelectedDate(date);
    };

    // Aktuelles Datum und Monat
    const currentDate = new Date();
    const [selectedYear, selectedMonth] = selectedDate.split('-');
    
    // Generiere eine Liste von Schuljahren für das Dropdown
    const monthOptions = [];
    const baseDate = new Date();
    
    // Bestimme das aktuelle Schuljahr
    const currentSchoolYear = currentDate.getMonth() >= 7 
        ? currentDate.getFullYear() 
        : currentDate.getFullYear() - 1;

    // Generiere 2 Jahre zurück und 2 Jahre vorwärts
    for (let yearOffset = -2; yearOffset <= 2; yearOffset++) {
        const schoolYearStart = currentSchoolYear + yearOffset;
        const schoolYearLabel = `${schoolYearStart}/${schoolYearStart + 1}`;
        
        // Generiere die 12 Monate für jedes Schuljahr (August bis Juli)
        const monthsInYear = [];
        for (let i = 0; i < 12; i++) {
            const date = new Date(schoolYearStart, 7 + i, 1); // Start mit August (7)
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            monthsInYear.push({
                key: monthKey,
                label: new Date(date).toLocaleDateString('de-CH', { month: 'long', year: 'numeric' })
            });
        }
        
        monthOptions.push({
            year: schoolYearLabel,
            months: monthsInYear
        });
    }

    // Gruppiere die Einträge nach Monaten
    const monthlyData = groupEntriesByMonth(timeEntries);
    const currentMonthData = monthlyData.find(m => m.month === selectedMonthKey) || {
        month: selectedMonthKey,
        entries: [],
        totalWorkMinutes: 0,
        totalAbsenceMinutes: 0
    };

    const handleMonthChange = (e) => {
        // When month is changed, set the date to the first of that month
        const [year, month] = e.target.value.split('-');
        setSelectedDate(`${year}-${month}-01`);
    };

    return (
        <main className={styles.container}>
            <div className={styles.header}>
                <h2>Zeiterfassung</h2>
            </div>

            <div className={styles.tabNavigation}>
                <button 
                    className={`${styles.tabButton}`}
                    onClick={() => navigate("/dashboard")}
                >
                    Dashboard
                </button>
                <button 
                    className={`${styles.tabButton} ${styles.activeTab}`}
                >
                    Arbeitszeiten
                </button>
                <button 
                    className={`${styles.tabButton}`}
                    onClick={() => navigate(`/grades/student/${user.studentId}`)}
                >
                    Noten
                </button>
            </div>

            {errors?._error && (
                <div className={styles.error}>
                    {errors._error}
                </div>
            )}

            <div className={styles.monthList}>
                <div className={styles.monthSection}>
                    <div className={styles.monthCard}>
                        <div className={styles.monthTitle}>
                            <select 
                                className={styles.monthSelect}
                                value={selectedMonthKey}
                                onChange={handleMonthChange}
                            >
                                {monthOptions.map(yearGroup => (
                                    <optgroup key={yearGroup.year} label={`Schuljahr ${yearGroup.year}`}>
                                        {yearGroup.months.map(month => (
                                            <option key={month.key} value={month.key}>
                                                {month.label}
                                            </option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>
                        </div>
                        <DayBars 
                            entries={currentMonthData.entries}
                            month={currentMonthData.month}
                            onDayClick={handleDayClick}
                            selectedDate={selectedDate}
                        />
                    </div>
                    <div className={styles.stats}>
                        <div className={styles.stat}>
                            <span className={styles.label}>Arbeitszeit:</span>
                            <span className={styles.value}>{formatWorkTime(currentMonthData.totalWorkMinutes)}</span>
                        </div>
                        {currentMonthData.totalAbsenceMinutes > 0 && (
                            <div className={styles.stat}>
                                <span className={styles.label}>Abwesenheit:</span>
                                <span className={styles.value}>{formatWorkTime(currentMonthData.totalAbsenceMinutes)}</span>
                            </div>
                        )}
                        <div className={styles.stat}>
                            <span className={styles.label}>Total:</span>
                            <span className={styles.value}>
                                {formatWorkTime(currentMonthData.totalWorkMinutes + currentMonthData.totalAbsenceMinutes)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>            <div className={styles.timeEntry}>
                <TimeForm timeEntry={timeEntries.find(entry => entry.date === selectedDate) || { date: selectedDate }} errors={errors} />
                <p className={styles.note}>
                    Alle Zeiten müssen in chronologischer Reihenfolge sein: 
                    Arbeitsbeginn → Pausenstart → Pausenende → Arbeitsende
                </p>
            </div>
        </main>
    )
}

// Stelle sicher, dass die Route richtig konfiguriert ist
TimeRoute.action = action;
TimeRoute.loader = loader;
TimeRoute.ErrorBoundary = ErrorBoundary;
