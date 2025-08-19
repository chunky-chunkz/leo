package ch.bbcag.backend.time;

import ch.bbcag.backend.student.Student;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;

import java.sql.Date;
import java.util.Objects;

@Entity
public class TimeEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private java.sql.Time startDay;

    @Column(nullable = false)
    private java.sql.Time startLunch;

    @Column(nullable = false)
    private java.sql.Time finishLunch;

    @Column(nullable = false)
    private java.sql.Time finishDay;

    @Size(max = 45)
    private String comment;

    @Column(nullable = false)
    private Date date;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)

    private Student student;

    @Column(nullable = false)
    private Integer totalWorkMinutes;

    private Integer absenceMinutes;


    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public java.sql.Time getStartDay() {
        return startDay;
    }

    public void setStartDay(java.sql.Time startDay) {
        this.startDay = startDay;
    }

    public java.sql.Time getStartLunch() {
        return startLunch;
    }

    public void setStartLunch(java.sql.Time startLunch) {
        this.startLunch = startLunch;
    }

    public java.sql.Time getFinishLunch() {
        return finishLunch;
    }

    public void setFinishLunch(java.sql.Time finishLunch) {
        this.finishLunch = finishLunch;
    }

    public java.sql.Time getFinishDay() {
        return finishDay;
    }

    public void setFinishDay(java.sql.Time finishDay) {
        this.finishDay = finishDay;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public Date getDate() {
        return date;
    }

    public void setDate(Date date) {
        this.date = date;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public Integer getTotalWorkMinutes() {
        return totalWorkMinutes;
    }

    public void setTotalWorkMinutes(Integer totalWorkMinutes) {
        this.totalWorkMinutes = totalWorkMinutes;
    }

    public Integer getAbsenceMinutes() {
        return absenceMinutes;
    }

    public void setAbsenceMinutes(Integer absenceMinutes) {
        this.absenceMinutes = absenceMinutes;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        TimeEntry time = (TimeEntry) o;
        return Objects.equals(id, time.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}