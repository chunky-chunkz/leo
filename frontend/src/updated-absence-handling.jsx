// Updated TimeRoute.jsx snippet for handling absence updates
// This updates the timeEntry.id conditional branch to use the new absence endpoint

if (timeEntry.id) {
    // For updating existing absences, use our new dedicated absence endpoint
    const absenceData = {
        absenceMinutes: absenceMinutes,
        comment: `[${timeEntry.absenceType}] ${timeEntry.comment || ""}`
    };
    
    console.log("Updating absence data:", absenceData);
    
    // For updates use new /times/{id}/absence endpoint
    const updateUrl = `http://localhost:8080/times/${timeEntry.id}/absence`;
    
    response = await fetch(updateUrl, {
        method: 'PUT',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.token}`
        },
        body: JSON.stringify(absenceData)
    });
} else {
    // For new absences, continue using the specialized /times/absence endpoint
    const absenceData = {
        studentId: parseInt(timeEntry.studentId),
        date: timeEntry.date,
        absenceType: timeEntry.absenceType,
        durationHours: timeEntry.absenceUnit === 'days' ? 8 : Number(timeEntry.absenceHours) || 1
    };
    
    console.log(`Creating new absence: ${absenceData.durationHours} hours (backend will handle conversion)`);
    
    response = await fetch('http://localhost:8080/times/absence', {
        method: 'POST',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.token}`
        },
        body: JSON.stringify(absenceData)
    });
}
