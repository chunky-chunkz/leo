package ch.bbcag.backend.student;

import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.coach.CoachMapper;
import ch.bbcag.backend.grade.GradeMapper;
import ch.bbcag.backend.user.UserStudentRequestDTO;

import java.util.stream.Collectors;

public class StudentMapper {

    public static StudentResponseDTO toResponseDTO(Student student) {
        StudentResponseDTO studentResponseDTO = new StudentResponseDTO();

        studentResponseDTO.setId(student.getId());
        studentResponseDTO.setFirstName(student.getFirstName());
        studentResponseDTO.setLastName(student.getLastName());
        studentResponseDTO.setCompany(student.getCompany());
        studentResponseDTO.setPostnumber(student.getPostnumber());
        studentResponseDTO.setCity(student.getCity());
        studentResponseDTO.setSchoolClass(student.getSchoolClass());
        studentResponseDTO.setBirthdate(student.getBirthdate());
        studentResponseDTO.setBms(student.isBms());
        if (student.getCoach() != null) {
            studentResponseDTO.setCoach(CoachMapper.toLightResponseDTO(student.getCoach()));
        } else {
            studentResponseDTO.setCoach(null); // oder einfach leer lassen
        }



        studentResponseDTO
                .setGrades(
                student.getGrades().stream()
                .map(GradeMapper::toResponseDTO)
                .collect(Collectors.toList())
        );

        return studentResponseDTO;
    }

    public static Student fromRequestDTO(StudentRequestDTO studentRequestDTO, Coach coach) {
        Student student = new Student();

        student.setFirstName(studentRequestDTO.getFirstName());
        student.setLastName(studentRequestDTO.getLastName());
        student.setCompany(studentRequestDTO.getCompany());
        student.setPostnumber(studentRequestDTO.getPostnumber());
        student.setCity(studentRequestDTO.getCity());
        student.setSchoolClass(studentRequestDTO.getSchoolClass());
        student.setBirthdate(studentRequestDTO.getBirthdate());
        student.setBms(studentRequestDTO.isBms());
        student.setCoach(coach);

        return student;
    }

    public static Student fromRequestDTO(UserStudentRequestDTO dto, Coach coach) {
        Student student = new Student();

        student.setFirstName(dto.getFirstName());
        student.setLastName(dto.getLastName());
        student.setCompany(dto.getCompany());
        student.setPostnumber(dto.getPostnumber());
        student.setCity(dto.getCity());
        student.setSchoolClass(dto.getSchoolClass());
        student.setBirthdate(dto.getBirthdate());
        student.setBms(dto.isBms());
        student.setCoach(coach);

        return student;
    }

    public static Student fromRequestDTO(StudentRequestDTO dto) {
        Student student = new Student();

        student.setFirstName(dto.getFirstName());
        student.setLastName(dto.getLastName());
        student.setCompany(dto.getCompany());
        student.setPostnumber(dto.getPostnumber());
        student.setCity(dto.getCity());
        student.setSchoolClass(dto.getSchoolClass());
        student.setBirthdate(dto.getBirthdate());
        student.setBms(dto.isBms());

        return student;
    }


    public static Student fromRequestDTO(UserStudentRequestDTO dto) {
        Student student = new Student();
        student.setFirstName(dto.getFirstName());
        student.setLastName(dto.getLastName());
        student.setCompany(dto.getCompany());
        student.setPostnumber(dto.getPostnumber());
        student.setCity(dto.getCity());
        student.setSchoolClass(dto.getSchoolClass());
        student.setBirthdate(dto.getBirthdate());
        student.setBms(dto.isBms());

        return student;
    }


    public static StudentLightResponseDTO toLightResponseDTO(Student student) {
        StudentLightResponseDTO dto = new StudentLightResponseDTO();
        dto.setId(student.getId());
        dto.setFirstName(student.getFirstName());
        dto.setLastName(student.getLastName());
        return dto;
    }


}
