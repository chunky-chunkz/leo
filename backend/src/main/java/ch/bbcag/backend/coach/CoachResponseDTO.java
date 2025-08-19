package ch.bbcag.backend.coach;

import ch.bbcag.backend.student.StudentLightResponseDTO;
import ch.bbcag.backend.student.StudentResponseDTO;
import ch.bbcag.backend.user.UserLightResponseDTO;
import ch.bbcag.backend.user.UserResponseDTO;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

public class CoachResponseDTO extends CoachRequestDTO {
    private Integer id;
    private UserLightResponseDTO user;
    private List<StudentLightResponseDTO> students;
    private String specialization;
    private String phone;


    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public UserLightResponseDTO getUser() {
        return user;
    }

    public void setUser(UserLightResponseDTO user) {
        this.user = user;
    }

    public List<StudentLightResponseDTO> getStudents() {
        return students;
    }

    public void setStudents(List<StudentLightResponseDTO> students) {
        this.students = students;
    }

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        if (!super.equals(o)) return false;
        CoachResponseDTO that = (CoachResponseDTO) o;
        return Objects.equals(id, that.id) && Objects.equals(user, that.user) && Objects.equals(students, that.students);
    }

    @Override
    public int hashCode() {
        return Objects.hash(super.hashCode(), id, user, students);
    }

    @Override
    public String toString() {
        return "CoachResponseDTO{" +
                "id=" + id +
                ", user=" + user +
                ", students=" + students +
                '}';
    }


}