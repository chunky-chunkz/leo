package ch.bbcag.backend.time;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.sql.Date;
import java.sql.Time;
import java.util.Objects;

public class TimeRequestDTO {
    @NotNull(message = "Start time is required")
    private Time startDay;

    @NotNull(message = "Lunch start time is required")
    private Time startLunch;

    @NotNull(message = "Lunch end time is required")
    private Time finishLunch;

    @NotNull(message = "End time is required")
    private Time finishDay;

    @Size(max = 45, message = "Comment must not exceed 45 characters")
    private String comment;

    @NotNull(message = "Date is required")
    private Date date;

    @NotNull(message = "Student ID is required")    private Integer studentId;
    
    private Integer absenceMinutes;

    public Time getStartDay() {
        return startDay;
    }

    public void setStartDay(Time startDay) {
        this.startDay = startDay;
    }

    public Time getStartLunch() {
        return startLunch;
    }

    public void setStartLunch(Time startLunch) {
        this.startLunch = startLunch;
    }

    public Time getFinishLunch() {
        return finishLunch;
    }

    public void setFinishLunch(Time finishLunch) {
        this.finishLunch = finishLunch;
    }

    public Time getFinishDay() {
        return finishDay;
    }

    public void setFinishDay(Time finishDay) {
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

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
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
        TimeRequestDTO that = (TimeRequestDTO) o;
        return Objects.equals(startDay, that.startDay) &&
                Objects.equals(startLunch, that.startLunch) &&
                Objects.equals(finishLunch, that.finishLunch) &&
                Objects.equals(finishDay, that.finishDay) &&
                Objects.equals(comment, that.comment) &&
                Objects.equals(date, that.date) &&
                Objects.equals(studentId, that.studentId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(startDay, startLunch, finishLunch, finishDay, comment, date, studentId);
    }
}