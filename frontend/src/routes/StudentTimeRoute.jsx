import { useNavigate, useLoaderData, redirect, useRouteError, Link, useParams } from "react-router-dom"
import { useState, useEffect } from "react"
import styles from "./TimeRoute.module.css"
import { getSession } from "@/lib/session"
import { fetchTimeEntriesByStudentId } from "@/lib/times"
import Button from "@/components/Button"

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

function DayBars({ entries, month }) {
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
            />
            <div className={styles.legend}>
                <span className={styles.legendItem}>
                    <span className={styles.legendColor} style={{ backgroundColor: '#3b82f6' }}></span>
                    Arbeitszeit
                </span>
                <span className={styles.legendItem}>
                    <span className={styles.legendColor} style={{ backgroundColor: '#f97316' }}></span>
                    Abwesenheit
                </span>
            </div>
            {days.map(day => {
                const dayData = dateToMinutes[day] || { total: 0, absence: 0 }
                const formattedDate = `${year}-${monthNum.padStart(2, '0')}-${String(day).padStart(2, '0')}`
                const date = new Date(Number(year), Number(monthNum) - 1, day)
                const isWeekend = [0, 6].includes(date.getDay())
                const dayEntries = entriesByDay[day] || []
                const isEmpty = dayData.total === 0
                const hasAbsence = dayData.absence > 0

                return (
                    <div 
                        key={day}
                        className={styles.barColumn}
                    >
                        <div
                            className={`${styles.bar} ${isEmpty ? styles.empty : ''} ${hasAbsence ? styles.hasAbsence : ''}`}
                            style={{
                                height: isEmpty ? '8px' : `${(dayData.total / SCALE_MINUTES) * 100}%`,
                                backgroundColor: hasAbsence ? '#f97316' : 
                                               isWeekend && !isEmpty ? '#cbd5e1' : undefined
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
    const navigate = useNavigate()
    
    return (
        <div className={styles.error}>
            <h2>Zeiterfassung nicht verfügbar</h2>
            <p>{error.message || "Ein unerwarteter Fehler ist aufgetreten."}</p>
            <Button onClick={() => navigate("/dashboard")}>
                Zurück zum Dashboard
            </Button>
        </div>
    )
}

export async function loader({ params }) {
    const session = getSession()
    if (!session?.token) {
        return redirect("/login")
    }
    
    // Check if the user is a coach or admin
    if (session.user.role !== 'COACH' && session.user.role !== 'ADMIN') {
        throw new Error("Sie benötigen Coach-Berechtigungen, um die Zeiten eines Studenten einzusehen.")
    }
    
    const { studentId } = params
    if (!studentId) {
        throw new Error("Keine Studenten-ID gefunden")
    }

    try {
        // Fetch student details
        const studentResponse = await fetch(`http://localhost:8080/students/${studentId}`, {
            headers: {
                'Authorization': `Bearer ${session.token}`,
                'Content-Type': 'application/json'
            }
        })

        if (!studentResponse.ok) {
            if (studentResponse.status === 404) {
                throw new Error("Student nicht gefunden")
            }
            throw new Error("Fehler beim Laden der Studentendaten")
        }

        const student = await studentResponse.json()

        // Fetch time entries
        const timeEntries = await fetchTimeEntriesByStudentId(studentId)
        
        return { 
            student,
            timeEntries: Array.isArray(timeEntries) ? timeEntries : []
        }
    } catch (error) {
        console.error('Error fetching student time data:', error)
        throw new Error("Die Zeiten konnten nicht geladen werden: " + error.message)
    }
}

export default function StudentTimeRoute() {
    const { student, timeEntries = [] } = useLoaderData()
    const [selectedMonth, setSelectedMonth] = useState('')
    
    // Group time entries by month
    const monthlyData = groupEntriesByMonth(timeEntries)
    
    // Set initial selected month to the most recent month
    useEffect(() => {
        if (monthlyData.length > 0 && !selectedMonth) {
            setSelectedMonth(monthlyData[0].month)
        }
    }, [monthlyData, selectedMonth])
    
    // Generate month options
    const monthOptions = monthlyData.map(data => ({
        value: data.month,
        label: formatMonthYear(data.month)
    }))
    
    // Get current month data
    const currentMonthData = monthlyData.find(data => data.month === selectedMonth) || {
        month: selectedMonth || '',
        entries: [],
        totalWorkMinutes: 0,
        totalAbsenceMinutes: 0
    }
    
    const handleMonthChange = (e) => {
        setSelectedMonth(e.target.value)
    }
    
    return (
        <main className={styles.container}>
            <div className={styles.header}>
                <h2>Zeiterfassung: {student.firstName} {student.lastName}</h2>
                <Link to="/dashboard" className={styles.backLink}>
                    Zurück zum Dashboard
                </Link>
            </div>

            {monthlyData.length === 0 ? (
                <div className={styles.noData}>
                    <p>Keine Zeiteinträge vorhanden für diesen Studenten.</p>
                </div>
            ) : (
                <div className={styles.monthList}>
                    <div className={styles.monthSection}>
                        <div className={styles.monthCard}>
                            <div className={styles.monthTitle}>
                                <select 
                                    className={styles.monthSelect}
                                    value={selectedMonth}
                                    onChange={handleMonthChange}
                                >
                                    {monthOptions.map(month => (
                                        <option key={month.value} value={month.value}>
                                            {month.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <DayBars 
                                entries={currentMonthData.entries}
                                month={currentMonthData.month}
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
                </div>
            )}
        </main>
    )
}

StudentTimeRoute.loader = loader
StudentTimeRoute.ErrorBoundary = ErrorBoundary