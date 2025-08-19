package ch.bbcag.backend.grade;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Objects;

public class CoachGradeRequestDTO {

    @NotNull
    private String subject;
    
    @NotNull
    private BigDecimal score;
    
    @NotNull
    private LocalDate date;
    
    @NotNull
    private String type;
    
    @NotNull
    private BigDecimal weight;
      private String comment;
    
    private Integer studentId;
    
    @NotNull
    private Integer coachId;

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public BigDecimal getGrade() {
        return score;
    }

    public void setGrade(BigDecimal score) {
        this.score = score;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public String getExamType() {
        return type;
    }

    public void setExamType(String type) {
        this.type = type;
    }

    public BigDecimal getWeight() {
        return weight;
    }

    public void setWeight(BigDecimal weight) {
        this.weight = weight;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
    }

    public Integer getCoachId() {
        return coachId;
    }

    public void setCoachId(Integer coachId) {
        this.coachId = coachId;
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        CoachGradeRequestDTO that = (CoachGradeRequestDTO) o;
        return Objects.equals(subject, that.subject) && 
               Objects.equals(score, that.score) && 
               Objects.equals(date, that.date) && 
               Objects.equals(type, that.type) && 
               Objects.equals(weight, that.weight) && 
               Objects.equals(comment, that.comment) &&
               Objects.equals(studentId, that.studentId) &&
               Objects.equals(coachId, that.coachId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(subject, score, date, type, weight, comment, studentId, coachId);
    }
}
