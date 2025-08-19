package ch.bbcag.backend.grade;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Objects;

public class GradeRequestDTO {

    private String subject;
    private BigDecimal score;
    private LocalDate date;
    private String type;
    private BigDecimal weight;
    private String comment;

    private Integer studentId;

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public BigDecimal getScore() {
        return score;
    }

    public void setScore(BigDecimal score) {
        this.score = score;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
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

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        GradeRequestDTO that = (GradeRequestDTO) o;
        return Objects.equals(subject, that.subject) && Objects.equals(score, that.score) && Objects.equals(date, that.date) && Objects.equals(type, that.type) && Objects.equals(weight, that.weight) && Objects.equals(comment, that.comment);
    }

    @Override
    public int hashCode() {
        return Objects.hash(subject, score, date, type, weight, comment);
    }
}
