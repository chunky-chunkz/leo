package ch.bbcag.backend.student;

import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.coach.CoachMapper;
import ch.bbcag.backend.coach.CoachRequestDTO;
import ch.bbcag.backend.coach.CoachService;
import ch.bbcag.backend.user.Role;
import ch.bbcag.backend.user.User;
import ch.bbcag.backend.user.UserService;
import ch.bbcag.backend.user.UserStudentRequestDTO;
import jakarta.persistence.EntityNotFoundException;
import org.apache.commons.lang3.StringUtils;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StudentService {
    private final StudentRepository studentRepository;
    private final UserService userService;
    private final CoachService coachService;

    public StudentService(StudentRepository studentRepository, UserService userService, CoachService coachService) {
        this.studentRepository = studentRepository;
        this.userService = userService;
        this.coachService = coachService;
    }

    public List<Student> findAll() {
        return studentRepository.findAll();
    }

    public Student findById(Integer id) {
        return studentRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    }

    public Student findByUserId(Integer userId) {
        return studentRepository.findByUserId(userId).orElseThrow(EntityNotFoundException::new);
    }

    public Student insert(Student student) {
        return studentRepository.save(student);
    }

    public Student update(Student changingStudent, Integer id) {
        Student existingStudent = this.findById(id);
        mergeStudents(existingStudent, changingStudent);
        return studentRepository.save(existingStudent);
    }

    private void mergeStudents(Student existing, Student changes) {
        if (changes.getFirstName() != null) {
            existing.setFirstName(changes.getFirstName());
        }
        if (changes.getLastName() != null) {
            existing.setLastName(changes.getLastName());
        }
        if (changes.getCompany() != null) {
            existing.setCompany(changes.getCompany());
        }
        if (changes.getPostnumber() != null) {
            existing.setPostnumber(changes.getPostnumber());
        }
        if (changes.getBirthdate() != null) {
            existing.setBirthdate(changes.getBirthdate());
        }
        if (changes.getCity() != null) {
            existing.setCity(changes.getCity());
        }
        if (changes.getSchoolClass() != null) {
            existing.setSchoolClass(changes.getSchoolClass());
        }
        if (changes.getCoach() != null) {
            existing.setCoach(changes.getCoach());
        }
        existing.setBms(changes.isBms());
    }

    public void deleteById(Integer id) {
        findById(id);
        studentRepository.deleteById(id);
    }

    public void deleteStudent(Integer id) {
        studentRepository.deleteById(id);
    }

    public Student updateStudent(Integer id, StudentRequestDTO dto) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Student not found with id: " + id));

        student.setBirthdate(dto.getBirthdate());
        student.setCity(dto.getCity());

        if (dto.getCoachId() != null) {
            Coach coach = coachService.findById(dto.getCoachId());
            student.setCoach(coach);
        }


        return studentRepository.save(student);
    }

    public Student createStudent(UserStudentRequestDTO dto) {
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setPassword(dto.getPassword());
        user.setRole(Role.STUDENT);
        user = userService.create(user);


        Student student = StudentMapper.fromRequestDTO(dto);
        student.setUser(user);

        return studentRepository.save(student);
    }

    public Student assignCoach(Integer studentId, Integer coachId) {
        System.out.println("Assigning coachId: " + coachId + " to studentId: " + studentId);

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new EntityNotFoundException("Student not found: " + studentId));

        Coach coach = coachService.findById(coachId);
        if (coach == null) {
            throw new EntityNotFoundException("Coach not found: " + coachId);
        }

        student.setCoach(coach);

        return studentRepository.save(student);
    }

}
