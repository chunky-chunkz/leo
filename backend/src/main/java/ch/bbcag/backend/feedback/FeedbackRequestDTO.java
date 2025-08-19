package ch.bbcag.backend.feedback;

import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.student.Student;

import java.time.LocalDate;
import java.util.Objects;

public class FeedbackRequestDTO {
    private Integer studentId;
    private Integer coachId;


    private String title;
    private String text;
    private int point;
    private LocalDate date;


    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public int getPoint() {
        return point;
    }

    public void setPoint(int point) {
        this.point = point;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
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
        FeedbackRequestDTO that = (FeedbackRequestDTO) o;
        return point == that.point && Objects.equals(studentId, that.studentId) && Objects.equals(coachId, that.coachId) && Objects.equals(title, that.title) && Objects.equals(text, that.text) && Objects.equals(date, that.date);
    }

    @Override
    public int hashCode() {
        return Objects.hash(studentId, coachId, title, text, point, date);
    }
}
