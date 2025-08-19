import { useState } from 'react'
import styles from './DayBars.module.css'

const TARGET_MINUTES = 492 // 8 hours and 12 minutes in minutes (8 * 60 + 12 = 492)

function formatWorkTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return `${hours}h ${minutes}min`
}

function formatTime(time) {
    if (!time) return '';
    // Wenn die Zeit bereits im richtigen Format ist (HH:mm), verwende sie direkt
    if (time.includes(':')) return time;
    // Ansonsten formatiere sie aus dem API-Format
    const [hours, minutes] = [Math.floor(time / 60), time % 60];
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate()
}

export default function DayBars({ entries }) {
    const [selectedMonth, setSelectedMonth] = useState(() => {
        // Default to current month if no entries
        if (!entries || entries.length === 0) {
            const now = new Date();
            return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        }
        
        // Find the most recent month with entries
        const dates = entries.map(entry => new Date(entry.date));
        const mostRecent = new Date(Math.max(...dates));
        return `${mostRecent.getFullYear()}-${String(mostRecent.getMonth() + 1).padStart(2, '0')}`;
    });
    
    // Filter entries for the selected month
    const monthEntries = entries.filter(entry => {
        const date = new Date(entry.date);
        const entryMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        return entryMonth === selectedMonth;
    });
    
    // Get unique months from entries for the dropdown
    const availableMonths = [...new Set(entries.map(entry => {
        const date = new Date(entry.date);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }))].sort().reverse();
    
    // If no entries for the selected month, show empty state
    if (monthEntries.length === 0) {
        return (
            <div className={styles.container}>
                <div className={styles.monthSelector}>
                    <label htmlFor="month-select">Monat auswählen:</label>
                    <select 
                        id="month-select"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className={styles.monthSelect}
                    >
                        {availableMonths.map(month => {
                            const [year, monthNum] = month.split('-');
                            const date = new Date(year, monthNum - 1);
                            const monthName = date.toLocaleDateString('de-CH', { month: 'long', year: 'numeric' });
                            return (
                                <option key={month} value={month}>{monthName}</option>
                            );
                        })}
                    </select>
                </div>
                <div className={styles.emptyState}>
                    Keine Einträge für diesen Monat vorhanden.
                </div>
            </div>
        );
    }
    
    const [year, monthNum] = selectedMonth.split('-')
    const daysInMonth = getDaysInMonth(Number(year), Number(monthNum))
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
    
    // Gruppiere Einträge nach Tagen
    const entriesByDay = monthEntries.reduce((acc, entry) => {
        const day = new Date(entry.date).getDate()
        if (!acc[day]) acc[day] = []
        acc[day].push(entry)
        return acc
    }, {})
    
    // Create a map of date to total work minutes
    const dateToMinutes = monthEntries.reduce((acc, entry) => {
        const day = new Date(entry.date).getDate()
        if (!acc[day]) acc[day] = 0
        if (!entry.isAbsence) {
            acc[day] = (acc[day] || 0) + (entry.totalWorkMinutes || 0)
        }
        return acc
    }, {})

    // Feste Skala: 12 Stunden = 720 Minuten
    const SCALE_MINUTES = 720
    
    // Calculate total work minutes for the month
    const totalWorkMinutes = monthEntries.reduce((sum, entry) => {
        return sum + (entry.totalWorkMinutes || 0);
    }, 0);
    
    // Calculate total absence minutes for the month
    const totalAbsenceMinutes = monthEntries.reduce((sum, entry) => {
        return sum + (entry.absenceMinutes || 0);
    }, 0);

    return (
        <div className={styles.container}>
            <div className={styles.monthSelector}>
                <label htmlFor="month-select">Monat auswählen:</label>
                <select 
                    id="month-select"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className={styles.monthSelect}
                >
                    {availableMonths.map(month => {
                        const [year, monthNum] = month.split('-');
                        const date = new Date(year, monthNum - 1);
                        const monthName = date.toLocaleDateString('de-CH', { month: 'long', year: 'numeric' });
                        return (
                            <option key={month} value={month}>{monthName}</option>
                        );
                    })}
                </select>
            </div>
            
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
                                                `${formatTime(entry.startDay?.substring(0, 5))} - ${formatTime(entry.finishDay?.substring(0, 5))} (${formatWorkTime(entry.totalWorkMinutes)})`
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )
                })}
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
                    <span className={styles.value}>{monthEntries.length}</span>
                </div>
            </div>
        </div>
    )
}
