import { Form } from "react-router"
import styles from "./GradebookForm.module.css"
import Input from "./Input"
import Button from "./Button"
import ButtonGroup from "./ButtonGroup"
import Select from "./Select.jsx"

export default function GradebookForm({ grade = {}, errors = {}, onCancel }) {

        const typeOptions = [
        "Chemie (Bms)", 
        "Mathe (Bms)", 
        "Englisch (Bms)", 
        "Französisch (Bms)",
        "üK 294 (Bbc)",
        "üK 295 (Bbc)",
        "üK 187 (Bbc)",
    ];


    return (
        <Form method="post" className={styles.form}>
            <Select
                label="Fach:"
                name="name"
                options={typeOptions}
                placeholder="Wähle das Fach aus"
                error={errors.subject}
                defaultValue={""}
            />
            <Input
                label="Note:"
                type="number"
                name="grade"
                step="0.1"
                min="1.0"
                max="6.0"
                placeholder="Gib deine Note ein"
                error={errors.grade}
                defaultValue=""
            />
            <Input
                label="Datum:"
                type="date"
                name="date"
                placeholder="Gib das Datum ein"
                error={errors.date}
                defaultValue=""
            />
            <Input
                label="Typ:"
                type="text"
                name="type"
                placeholder="Was für eine Prüfung war es?"
                error={errors.type}
                defaultValue=""
            />            
            <Input
                label="Gewichtung:"
                type="number"
                name="weight"
                step="0.1"
                min="0.1"
                max="1.0"
                placeholder="Gib die Gewichtung ein"
                error={errors.weight}
                defaultValue="1.0"
            />
            <Input
                label="Kommentar:"
                type="text"
                name="comment"
                placeholder="Optional: Füge einen Kommentar hinzu"
                error={errors.comment}
                defaultValue=""
            />


            <ButtonGroup>
                <Button type="submit" secondary>Speichern</Button>
                <Button type="button" secondary onClick={onCancel}>
                    Abbrechen
                </Button>
            </ButtonGroup>
        </Form>
    )
}