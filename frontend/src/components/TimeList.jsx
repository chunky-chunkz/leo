import { Form } from 'react-router-dom'
import styles from './TimeList.module.css'
import Button from './Button'

function formatWorkTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return `${hours}h ${minutes}min`
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('de-CH', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    })
}

function formatTime(timeString) {
    return timeString.substring(0, 5) // Returns HH:mm format
}

export default function TimeList({ timeEntries }) {
    if (!timeEntries?.length) {
        return (
            <div className={styles.empty}>
                Keine Zeiteinträge gefunden.
            </div>
        )
    }

    return (
        <div className={styles.container}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Datum</th>
                        <th>Start</th>
                        <th>Pause Start</th>
                        <th>Pause Ende</th>
                        <th>Ende</th>
                        <th>Zeit</th>
                        <th>Kommentar</th>
                        <th>Aktionen</th>
                    </tr>
                </thead>
                <tbody>
                    {timeEntries.map(entry => (
                        <tr key={entry.id} className={entry.absenceMinutes ? styles.absenceRow : ''}>
                            <td>{formatDate(entry.date)}</td>
                            <td>{entry.startDay ? formatTime(entry.startDay) : '-'}</td>
                            <td>{entry.startLunch ? formatTime(entry.startLunch) : '-'}</td>
                            <td>{entry.finishLunch ? formatTime(entry.finishLunch) : '-'}</td>
                            <td>{entry.finishDay ? formatTime(entry.finishDay) : '-'}</td>                            <td>
                                {formatWorkTime(entry.totalWorkMinutes)}
                                {entry.absenceMinutes > 0 && (
                                    <span className={styles.absenceTime}>
                                        {" "}(davon {formatWorkTime(entry.absenceMinutes)} Abwesenheit)
                                    </span>
                                )}
                            </td>
                            <td>{entry.comment}</td>
                            <td>
                                <Form method="delete" style={{ display: 'inline' }}>
                                    <input type="hidden" name="timeEntryId" value={entry.id} />
                                    <Button type="submit" secondary>Löschen</Button>
                                </Form>
                                {' '}
                                <Form method="get" action={`/time/${entry.id}/edit`} style={{ display: 'inline' }}>
                                    <Button type="submit" secondary>Bearbeiten</Button>
                                </Form>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}