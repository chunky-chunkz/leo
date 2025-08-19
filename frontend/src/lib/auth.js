const URL = "http://localhost:8080"

export async function signIn({ email, password }) {
    try {
        const response = await fetch(`${URL}/users/signin`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
        })

        if (!response.ok) {
            const errorData = await response.text()
            if (response.status === 401) {
                throw new Error("Ungültige E-Mail oder Passwort")
            }
            throw new Error(`Anmeldung fehlgeschlagen: ${errorData}`)
        }

        const loginData = await response.json()
        if (!loginData.user || !loginData.token) {
            throw new Error("Ungültige Antwort vom Server")
        }

        // Add studentId to session if user is a student
        if (loginData.user.role === 'STUDENT' && loginData.user.studentResponseDTO?.id) {
            loginData.user.studentId = loginData.user.studentResponseDTO.id
            // Auch Name setzen für die Anzeige
            loginData.user.firstName = loginData.user.studentResponseDTO.firstName || loginData.user.firstName
            loginData.user.lastName = loginData.user.studentResponseDTO.lastName || loginData.user.lastName
        }
        
        // Add coachId to session if user is a coach
        if (loginData.user.role === 'COACH' && loginData.user.coachResponseDTO?.id) {
            // Debug output to see the exact structure
            console.log("Coach login data:", loginData.user.coachResponseDTO)
            
            // Set the coachId
            loginData.user.coachId = loginData.user.coachResponseDTO.id
            
            // Get first/last name from the coach user object if available
            if (loginData.user.coachResponseDTO.user) {
                // Use name from coach user if available, fallback to existing names
                loginData.user.firstName = loginData.user.firstName || loginData.user.coachResponseDTO.firstName || ""
                loginData.user.lastName = loginData.user.lastName || loginData.user.coachResponseDTO.lastName || ""
            }
        }

        console.log("Processed login data:", loginData.user)
        return loginData
    } catch (error) {
        console.error('Login error:', error)
        throw error
    }
}

export async function signUp(credentials) {
    const response = await fetch(`${URL}/users/signup-student`, {
        method: "POST",
        headers: {
            "content-type": "application/json",
        },
        body: JSON.stringify(credentials),
    })

    if (!response.ok) {
        throw new Error(
            `Error while fetching, status: ${response.status}, message: ${response.message}`
        )
    }

    return await response.json()
}

export async function signUpCoach(coach) {
    // Diese Funktion sollte nur von Administratoren aufgerufen werden
    const session = JSON.parse(localStorage.getItem("session"))
    const token = session?.token
    
    if (!token) {
        throw new Error("Kein Authentifizierungstoken vorhanden")
    }
    
    // Convert the flat coach object to the structure expected by the backend
    const formattedCoach = {
        username: coach.username,
        email: coach.email,
        password: coach.password,
        birthdate: coach.birthdate,
        city: coach.city,
        team: coach.team,
        specialization: coach.specialization,
        phone: coach.phone
    };
    
    console.log("Sending formatted coach data:", formattedCoach)
      
    try {        const response = await fetch(`${URL}/users/signup-coach`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(formattedCoach)
        })

        if (!response.ok) {
            const errorData = await response.text()
            console.error("Coach registration failed:", {
                status: response.status,
                body: errorData,
                sentData: formattedCoach,
            })
            throw new Error(
                `Coach-Registrierung fehlgeschlagen (${response.status}): ${errorData}`
            )
        }

        const result = await response.json()
        console.log("Coach registration successful:", result)
        return result
    } catch (error) {
        console.error("Network or parsing error:", error)
        throw error
    }
}

// Holt alle Benutzer, gruppiert nach Rolle (Studenten und Coaches)
export async function getAllUsers() {
    const session = JSON.parse(localStorage.getItem("session"))
    const token = session?.token
    
    if (!token) {
        throw new Error("Kein Authentifizierungstoken vorhanden")
    }
    
    try {
        const response = await fetch(`${URL}/users`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        })
        
        if (!response.ok) {
            const errorData = await response.text()
            console.error("Failed to fetch users:", {
                status: response.status,
                body: errorData
            })
            throw new Error(`Fehler beim Abrufen der Benutzer (${response.status}): ${errorData}`)
        }
        
        return await response.json()
    } catch (error) {
        console.error("Error in getAllUsers:", error)
        throw error
    }
}

// Weist einen Studenten einem Coach zu
export async function assignCoach(studentId, coachId) {
    const session = JSON.parse(localStorage.getItem("session"))
    const token = session?.token
    
    if (!token) {
        throw new Error("Kein Authentifizierungstoken vorhanden")
    }
    
    try {
        console.log(`Starte Coach-Zuweisung: Student ${studentId}, Coach ${coachId}`);
        
        const response = await fetch(`${URL}/students/${studentId}/assign-coach/${coachId}`, {
            method: "PUT",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        })
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Fehler beim Zuweisen des Coaches (${response.status}): ${errorText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error("Error in assignCoach:", error);
        throw new Error("Der Server konnte die Zuweisung nicht durchführen. Möglicherweise besteht bereits eine Verbindung zwischen diesem Studenten und Coach oder es gibt ein Problem mit der Datenbank.");
    }
}

// Holt alle einem Coach zugewiesenen Studenten
export async function getStudentsForCoach(coachId) {
    const session = JSON.parse(localStorage.getItem("session"))
    const token = session?.token
    
    if (!token) {
        throw new Error("Kein Authentifizierungstoken vorhanden")
    }
    
    try {
        // Fixed endpoint to match backend implementation
        const response = await fetch(`${URL}/students?coachId=${coachId}`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        })
        
        if (!response.ok) {
            const errorData = await response.text()
            console.error("Failed to fetch students for coach:", {
                status: response.status,
                body: errorData
            })
            throw new Error(`Fehler beim Abrufen der Studenten (${response.status}): ${errorData}`)
        }
        
        return await response.json()
    } catch (error) {
        console.error("Error in getStudentsForCoach:", error)
        throw error
    }
}

// Löscht einen Benutzer (Student oder Coach) aus dem System
export async function deleteUser(userId, entityId, userType) {
    const session = JSON.parse(localStorage.getItem("session"))
    const token = session?.token
    
    if (!token) {
        throw new Error("Kein Authentifizierungstoken vorhanden")
    }
    
    try {
        // Prüfen, ob die entityId verfügbar ist
        if (!entityId) {
            console.warn(`${userType} entity ID nicht gefunden für User ID ${userId}. Die Entity-ID ist erforderlich für das Löschen.`);
            throw new Error(`Keine gültige ${userType} ID gefunden. Löschen nicht möglich.`);
        }
        
        // Das Backend erwartet nur die entity ID (student.id oder coach.id) für die Löschung
        // Die Endpunkte sind /students/{id} und /coaches/{id}
        const endpoint = userType.toLowerCase() === 'coach' 
            ? `${URL}/coaches/${entityId}` 
            : `${URL}/students/${entityId}`;
            
        console.log(`Sende Löschanfrage an: ${endpoint}`);
            
        const response = await fetch(endpoint, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });
        
        if (!response.ok) {
            // Detaillierte Fehlerinformationen ausgeben
            let errorText = "Unbekannter Fehler";
            try {
                const errorObj = await response.json();
                errorText = JSON.stringify(errorObj);
            } catch (parseError) {
                errorText = await response.text();
            }
            
            console.error(`Löschung fehlgeschlagen (${userType}):`, {
                status: response.status,
                endpoint: endpoint,
                error: errorText
            });
            
            throw new Error(`Fehler beim Löschen des Benutzers (${response.status}): ${errorText}`);
        }
        
        console.log(`Erfolgreiche Löschung: ${userType} mit ID ${entityId}`);
        return true; // Erfolgreiche Löschung
    } catch (error) {
        console.error(`Error in deleteUser for ${userType}:`, error);
        throw error;
    }
}
