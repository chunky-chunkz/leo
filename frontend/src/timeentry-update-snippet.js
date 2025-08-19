// Updated TimeRoute.jsx snippet
// For absence entries, we need to prepare the data differently            
if (timeEntry.id) {
    // For updating existing absences, we need to fetch the current time values first
    // to avoid validation errors from missing required fields
    const timeEntryResponse = await fetch(`http://localhost:8080/times/${timeEntry.id}`, {
        headers: {
            "Authorization": `Bearer ${session.token}`
        }
    });
    
    if (!timeEntryResponse.ok) {
        console.error("Failed to fetch existing time entry");
        return { _error: "Fehler beim Abrufen des Zeiteintrags. Bitte erneut versuchen." };
    }
    
    const existingEntry = await timeEntryResponse.json();
    
    // Use existing time values to maintain them in the update
    const absenceData = {
        studentId: parseInt(timeEntry.studentId),
        date: timeEntry.date,
        startDay: existingEntry.startDay || "00:00:00",
        startLunch: existingEntry.startLunch || "00:00:00",
        finishLunch: existingEntry.finishLunch || "00:00:00",
        finishDay: existingEntry.finishDay || "00:00:00",
        absenceMinutes: absenceMinutes,
        comment: `[${timeEntry.absenceType}] ${timeEntry.comment || ""}`
    };
    
    console.log("Updating absence data:", absenceData);
    
    // For updates use /times/{id} endpoint
    const updateUrl = `http://localhost:8080/times/${timeEntry.id}`;
    
    response = await fetch(updateUrl, {
        method: 'PUT',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.token}`
        },
        body: JSON.stringify(absenceData)
    });
} 
