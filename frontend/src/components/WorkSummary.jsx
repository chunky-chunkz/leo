import styles from './WorkSummary.module.css'

function formatWorkTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return `${hours}h ${minutes}min`
}

export default function WorkSummary({ timeEntries }) {
    if (!timeEntries?.length) return null

    const totalMinutes = timeEntries.reduce((sum, entry) => {
        const workMinutes = entry.totalWorkMinutes || 0
        const absenceMinutes = entry.absenceMinutes || 0
        return sum + workMinutes + absenceMinutes
    }, 0)
    
    const averageMinutes = Math.round(totalMinutes / timeEntries.length)

    return (
        <div className={styles.summary}>
            <div className={styles.stat}>
                <h3>Gesamtzeit (inkl. Abwesenheit)</h3>
                <p>{formatWorkTime(totalMinutes)}</p>
            </div>
            <div className={styles.stat}>
                <h3>Durchschnittliche Zeit</h3>
                <p>{formatWorkTime(averageMinutes)}</p>
            </div>
            <div className={styles.stat}>
                <h3>Anzahl Einträge</h3>
                <p>{timeEntries.length}</p>
            </div>
        </div>
    )
}