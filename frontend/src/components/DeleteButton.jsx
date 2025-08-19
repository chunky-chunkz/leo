import { Form } from "react-router-dom"
import Button from "./Button"

/**
 * Eine Komponente für den Lösch-Button, der ein DELETE-Formular enthält
 */
export default function DeleteButton({ entryId }) {
    console.log("Rendering DeleteButton with entryId:", entryId);
    
    if (!entryId) {
        return null; // Nichts anzeigen, wenn keine ID vorhanden ist
    }
    
    return (
        <Form method="delete" action="/time" style={{ display: 'inline' }}>
            <input type="hidden" name="timeEntryId" value={entryId} />
            <Button type="submit" secondary>Löschen</Button>
        </Form>
    );
}
