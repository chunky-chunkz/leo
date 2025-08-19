package ch.bbcag.backend.grade;

import ch.bbcag.backend.student.Student;

public class GradeMapper {    public static GradeResponseDTO toResponseDTO(Grade grade) {
        GradeResponseDTO gradeResponseDTO = new GradeResponseDTO();

        gradeResponseDTO.setId(grade.getId());
        gradeResponseDTO.setStudentId(grade.getStudent() != null ? grade.getStudent().getId() : null);
        gradeResponseDTO.setWeight(grade.getWeight());
        gradeResponseDTO.setComment(grade.getComment());
        gradeResponseDTO.setDate(grade.getDate());
        gradeResponseDTO.setSubject(grade.getSubject());
        gradeResponseDTO.setScore(grade.getScore());
        gradeResponseDTO.setType(grade.getType());

        return gradeResponseDTO;
    }

    public static Grade fromRequestDTO(GradeRequestDTO gradeRequestDTO, Student student) {
        Grade grade = new Grade();

        grade.setComment(gradeRequestDTO.getComment());
        grade.setDate(gradeRequestDTO.getDate());
        grade.setType(gradeRequestDTO.getType());
        grade.setScore(gradeRequestDTO.getScore());
        grade.setSubject(gradeRequestDTO.getSubject());
        grade.setWeight(gradeRequestDTO.getWeight());
        grade.setStudent(student);

        return grade;
    }

    public static Grade fromCoachRequestDTO(CoachGradeRequestDTO coachGradeRequestDTO, Student student) {
        Grade grade = new Grade();

        grade.setComment(coachGradeRequestDTO.getComment());
        grade.setDate(coachGradeRequestDTO.getDate());
        grade.setType(coachGradeRequestDTO.getExamType());
        grade.setScore(coachGradeRequestDTO.getGrade());
        grade.setSubject(coachGradeRequestDTO.getSubject());
        grade.setWeight(coachGradeRequestDTO.getWeight());
        grade.setStudent(student);

        return grade;
    }
}
