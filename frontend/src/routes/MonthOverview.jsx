import { useLoaderData, redirect, useRouteError, Link } from "react-router-dom"
import { getSession } from "@/lib/session"
import styles from "./MonthOverview.module.css"

const TARGET_MINUTES = 492 // 8 hours and 12 minutes in minutes (8 * 60 + 12 = 492)

function getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate()
}

export async function loader() {
    const session = getSession()
    if (!session?.token || !session?.user) {
        return redirect("/login")
    }

    if (!session.user.studentId) {
        throw new Error("Keine Studenten-ID gefunden")
    }

    try {
        const response = await fetch(`http://localhost:8080/times/student/${session.user.studentId}`, {
            headers: {
                Authorization: `Bearer ${session.token}`
            }
        })

        if (!response.ok) {
            if (response.status === 401) {
                localStorage.removeItem("session")
                throw new Error("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.")
            }
            throw new Error("Zeiteinträge konnten nicht geladen werden")
        }

        const timeEntries = await response.json()
        return groupEntriesByMonth(timeEntries)
    } catch (error) {
        throw error
    }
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

function formatWorkTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return `${hours}h ${minutes}min`
}

function formatMonthYear(monthKey) {
    const [year, month] = monthKey.split('-')
    const date = new Date(Number(year), Number(month) - 1)
    return date.toLocaleDateString('de-CH', { month: 'long', year: 'numeric' })
}

function formatTime(time) {
    if (!time) return '';
    // Wenn die Zeit bereits im richtigen Format ist (HH:mm), verwende sie direkt
    if (time.includes(':')) return time;
    // Ansonsten formatiere sie aus dem API-Format
    const [hours, minutes] = [Math.floor(time / 60), time % 60];
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function DayBars({ entries, month }) {
    const [year, monthNum] = month.split('-')
    const daysInMonth = getDaysInMonth(Number(year), Number(monthNum))
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
    
    // Gruppiere Einträge nach Tagen
    const entriesByDay = entries.reduce((acc, entry) => {
        const day = new Date(entry.date).getDate()
        if (!acc[day]) acc[day] = []
        acc[day].push(entry)
        return acc
    }, {})
    
    // Create a map of date to total work minutes
    const dateToMinutes = entries.reduce((acc, entry) => {
        const day = new Date(entry.date).getDate()
        if (!acc[day]) acc[day] = 0
        if (!entry.isAbsence) {
            acc[day] = (acc[day] || 0) + (entry.totalWorkMinutes || 0)
        }
        return acc
    }, {})

    // Feste Skala: 12 Stunden = 720 Minuten
    const SCALE_MINUTES = 720

    return (
        <div className={styles.barChart}>
            <div 
                className={styles.targetLine} 
                style={{ bottom: `${(TARGET_MINUTES / SCALE_MINUTES) * 100}%` }}
                title="Sollzeit: 8h 12min"
            />
            {days.map(day => {
                const minutes = dateToMinutes[day] || 0
                const height = minutes ? `${(minutes / SCALE_MINUTES) * 100}%` : '0'
                const date = new Date(Number(year), Number(monthNum) - 1, day)
                const isWeekend = [0, 6].includes(date.getDay())
                const dayEntries = entriesByDay[day] || []

                return (
                    <div
                        key={day}
                        className={styles.bar}
                        style={{ 
                            height,
                            backgroundColor: isWeekend ? '#cbd5e1' : undefined,
                            opacity: minutes ? 1 : 0.3
                        }}
                    >
                        <span className={styles.barLabel}>{day}</span>
                        {minutes > 0 && (
                            <span className={styles.barTime}>
                                {formatWorkTime(minutes)}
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
                                            `${formatTime(entry.startTimeInMinutes)} - ${formatTime(entry.endTimeInMinutes)} (${formatWorkTime(entry.totalWorkMinutes)})`
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    )
}

export default function MonthlyOverview() {
    const monthlyData = useLoaderData()

    return (
        <main className={styles.container}>
            <div className={styles.header}>
                <h2>Monatsübersicht</h2>
                <Link to="/time" className={styles.backLink}>
                    Zurück zur Zeiterfassung
                </Link>
            </div>

            <div className={styles.monthList}>
                {monthlyData.map(({ month, entries, totalWorkMinutes, totalAbsenceMinutes }) => (
                    <div key={month}>
                        <div className={styles.monthCard}>
                            <h3>{formatMonthYear(month)}</h3>
                            <DayBars entries={entries} month={month} />
                        </div>
                        <div className={styles.stats}>
                            <div className={styles.stat}>
                                <span className={styles.label}>Arbeitszeit:</span>
                                <span className={styles.value}>{formatWorkTime(totalWorkMinutes)}</span>
                            </div>
                            {totalAbsenceMinutes > 0 && (
                                <div className={styles.stat}>
                                    <span className={styles.label}>Abwesenheit:</span>
                                    <span className={styles.value}>{formatWorkTime(totalAbsenceMinutes)}</span>
                                </div>
                            )}
                            <div className={styles.stat}>
                                <span className={styles.label}>Total:</span>
                                <span className={styles.value}>{formatWorkTime(totalWorkMinutes + totalAbsenceMinutes)}</span>
                            </div>
                            <div className={styles.stat}>
                                <span className={styles.label}>Einträge:</span>
                                <span className={styles.value}>{entries.length}</span>
                            </div>
                        </div>
                    </div>
                ))}

                {monthlyData.length === 0 && (
                    <div className={styles.empty}>
                        Keine Zeiteinträge gefunden.
                    </div>
                )}
            </div>
        </main>
    )
}

MonthlyOverview.ErrorBoundary = function ErrorBoundary() {
    const error = useRouteError()
    
    return (
        <div className={styles.error}>
            <h2>Monatsübersicht nicht verfügbar</h2>
            <p>{error.message || "Ein unerwarteter Fehler ist aufgetreten."}</p>
            <Link to="/time" className={styles.backLink}>
                Zurück zur Zeiterfassung
            </Link>
        </div>
    )
}