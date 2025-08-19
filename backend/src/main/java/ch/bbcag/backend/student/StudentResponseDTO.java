package ch.bbcag.backend.student;

import java.util.List;
import java.util.Objects;

import ch.bbcag.backend.coach.CoachLightResponseDTO;
import ch.bbcag.backend.coach.CoachResponseDTO;
import ch.bbcag.backend.grade.GradeResponseDTO;

public class StudentResponseDTO extends StudentRequestDTO {
    private Integer id;
    private List<GradeResponseDTO> grades;
    private CoachLightResponseDTO coach;


    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public List<GradeResponseDTO> getGrades() {
        return grades;
    }

    public void setGrades(List<GradeResponseDTO> grades) {
        this.grades = grades;
    }

    public CoachLightResponseDTO getCoach() {
        return coach;
    }

    public void setCoach(CoachLightResponseDTO coach) {
        this.coach = coach;
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        if (!super.equals(o)) return false;
        StudentResponseDTO that = (StudentResponseDTO) o;
        return Objects.equals(id, that.id) && Objects.equals(grades, that.grades) && Objects.equals(coach, that.coach);
    }

    @Override
    public int hashCode() {
        return Objects.hash(super.hashCode(), id, grades, coach);
    }

    @Override
    public String toString() {
        return "StudentResponseDTO{" +
                "id=" + id +
                ", grades=" + grades +
                ", coach=" + coach +
                '}';
    }
}
