import React from 'react'
import { Form, redirect, useRouteError, useParams } from "react-router-dom"
import { createGrade } from "@/lib/grades.js"
import { getSession } from "@/lib/session.js"
import Button from "@/components/Button"
import ButtonGroup from "@/components/ButtonGroup"
import Input from "@/components/Input"
import styles from "./AddScoreRoute.module.css"

async function clientAction({ request }) {
    const formData = await request.formData();
    const session = getSession();
    if (!session?.user?.studentId) {
        throw new Error("You must be logged in as a student to add grades");
    }    // Get all values from form
    const subject = formData.get("subject");
    const score = parseFloat(formData.get("grade"));
    const date = formData.get("date") || new Date().toISOString().split('T')[0];
    const type = formData.get("type") || "Test";
    const weight = parseFloat(formData.get("weight")) || 1.0;
    const comment = formData.get("comment") || "-";



    const grade = {
        subject: subject,
        score: score,
        date: date,
        type: type,
        weight: weight,
        comment: comment,
        student: {
            id: session.user.studentId
        }
    };    // Validate required fields
    if (!subject) {
        throw new Error("Subject is required");
    }
    if (!score || isNaN(score)) {
        throw new Error("Score is required");
    }
    if (!date) {
        throw new Error("Date is required");
    }

    // Validate score range
    if (score < 1.0 || score > 6.0) {
        throw new Error("Score must be between 1.0 and 6.0");
    }

    await createGrade(grade);
    return redirect(`/grades/student/${session.user.studentId}`);
}

export default function AddScoreRoute() {
    const { subject } = useParams();
    
    return (
        <main>
            <h1>Note hinzufügen für {subject}</h1>
            <Form method="post" className={styles.form}>
                <input type="hidden" name="subject" value={subject} />
                <Input
                    label="Note:"
                    type="number"
                    name="grade"
                    step="0.1"
                    min="1.0"
                    max="6.0"
                    placeholder="Gib deine Note ein"
                    required
                />
                <Input
                    label="Datum:"
                    type="date"
                    name="date"
                    placeholder="Gib das Datum ein"
                />
                <Input
                    label="Typ:"
                    type="text"
                    name="type"
                    placeholder="Was für eine Prüfung war es?"
                />
                <Input
                    label="Gewichtung:"
                    type="number"
                    name="weight"
                    placeholder="Gib die Gewichtung ein"
                    defaultValue="1.0"
                />
                <Input
                    label="Kommentar:"
                    type="text"
                    name="comment"
                    placeholder="Optional: Füge einen Kommentar hinzu"
                    defaultValue="-"
                />
                <ButtonGroup>
                    <Button type="submit">Note speichern</Button>
                </ButtonGroup>
            </Form>
        </main>
    );
}

function ErrorBoundary() {
    const error = useRouteError();
    return (
        <div className={styles.error}>
            <h1>Oops! Something went wrong</h1>
            <p>{error.message}</p>
            <ButtonGroup>
                <Button onClick={() => window.history.back()}>Go Back</Button>
            </ButtonGroup>
        </div>
    );
}

AddScoreRoute.action = clientAction;
AddScoreRoute.ErrorBoundary = ErrorBoundary;
