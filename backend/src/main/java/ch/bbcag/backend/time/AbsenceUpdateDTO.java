package ch.bbcag.backend.time;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class AbsenceUpdateDTO {
    @NotNull(message = "Absence minutes is required")
    private Integer absenceMinutes;
    
    @Size(max = 45, message = "Comment must not exceed 45 characters")
    private String comment;
    
    public Integer getAbsenceMinutes() {
        return absenceMinutes;
    }
    
    public void setAbsenceMinutes(Integer absenceMinutes) {
        this.absenceMinutes = absenceMinutes;
    }
    
    public String getComment() {
        return comment;
    }
    
    public void setComment(String comment) {
        this.comment = comment;
    }
}
