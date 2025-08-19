package ch.bbcag.backend.time;

import java.util.Objects;

public class TimeResponseDTO extends TimeRequestDTO {
    private Integer id;
    private String studentName;
    private Integer totalWorkMinutes;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public Integer getTotalWorkMinutes() {
        return totalWorkMinutes;
    }

    public void setTotalWorkMinutes(Integer totalWorkMinutes) {
        this.totalWorkMinutes = totalWorkMinutes;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        if (!super.equals(o)) return false;
        TimeResponseDTO that = (TimeResponseDTO) o;
        return Objects.equals(id, that.id) && Objects.equals(studentName, that.studentName) && Objects.equals(totalWorkMinutes, that.totalWorkMinutes);
    }

    @Override
    public int hashCode() {
        return Objects.hash(super.hashCode(), id, studentName, totalWorkMinutes);
    }
}