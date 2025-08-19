package ch.bbcag.backend.time;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.sql.Date;

public class AbsenceRequestDTO {
    @NotNull(message = "Student ID is required")
    private Integer studentId;

    @NotNull(message = "Date is required")
    private Date date;

    @NotNull(message = "Absence type is required")
    private String absenceType;

    @NotNull(message = "Duration hours is required")
    @Positive(message = "Duration hours must be positive")
    @Min(value = 1, message = "Duration hours must be at least 1")
    private Integer durationHours;

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
    }

    public Date getDate() {
        return date;
    }

    public void setDate(Date date) {
        this.date = date;
    }

    public String getAbsenceType() {
        return absenceType;
    }

    public void setAbsenceType(String absenceType) {
        this.absenceType = absenceType;
    }

    public Integer getDurationHours() {
        return durationHours;
    }

    public void setDurationHours(Integer durationHours) {
        this.durationHours = durationHours;
    }
}
