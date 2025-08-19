package ch.bbcag.backend.user;

import ch.bbcag.backend.coach.CoachResponseDTO;
import ch.bbcag.backend.student.StudentResponseDTO;

import java.util.Objects;

public class UserResponseDTO extends UserRequestDTO {
    private Integer id;
    private String role;
    private Integer studentId;
    private String firstName;
    private String lastName;
    private StudentResponseDTO studentResponseDTO;
    private CoachResponseDTO coachResponseDTO;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        UserResponseDTO that = (UserResponseDTO) o;
        return Objects.equals(id, that.id) && 
               Objects.equals(role, that.role) && 
               Objects.equals(studentId, that.studentId) &&
               Objects.equals(firstName, that.firstName) &&
               Objects.equals(lastName, that.lastName);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, role, studentId, firstName, lastName);
    }

    @Override
    public String toString() {
        return "UserResponseDTO{" +
                "id=" + id +
                ", role='" + role + '\'' +
                ", studentId=" + studentId +
                ", firstName='" + firstName + '\'' +
                ", lastName='" + lastName + '\'' +
                '}';
    }

    public StudentResponseDTO getStudentResponseDTO() {
        return studentResponseDTO;
    }

    public void setStudentResponseDTO(StudentResponseDTO studentResponseDTO) {
        this.studentResponseDTO = studentResponseDTO;
    }

    public CoachResponseDTO getCoachResponseDTO() {
        return coachResponseDTO;
    }

    public void setCoachResponseDTO(CoachResponseDTO coachResponseDTO) {
        this.coachResponseDTO = coachResponseDTO;
    }
}