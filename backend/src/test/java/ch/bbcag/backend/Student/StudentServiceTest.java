package ch.bbcag.backend.Student;

import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.coach.CoachService;
import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.student.StudentRepository;
import ch.bbcag.backend.student.StudentService;
import ch.bbcag.backend.user.UserService;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.Optional;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class StudentServiceTest {

    private StudentRepository studentRepository;
    private UserService userService;
    private CoachService coachService;
    private StudentService studentService;

    @BeforeEach
    void setUp() {
        studentRepository = mock(StudentRepository.class);
        userService = mock(UserService.class);
        coachService = mock(CoachService.class);
        studentService = new StudentService(studentRepository, userService, coachService);
    }

    @Test
    void findById_shouldReturnStudent() {
        Student student = new Student(1);
        when(studentRepository.findById(1)).thenReturn(Optional.of(student));

        Student found = studentService.findById(1);

        assertEquals(1, found.getId());
    }

    @Test
    void findById_shouldThrowIfNotFound() {
        when(studentRepository.findById(1)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> studentService.findById(1));
    }

    @Test
    void update_shouldUpdateFields() {
        Student old = new Student(1);
        old.setCity("Old City");

        Student update = new Student();
        update.setCity("New City");

        when(studentRepository.findById(1)).thenReturn(Optional.of(old));
        when(studentRepository.save(any())).thenReturn(old);

        Student result = studentService.update(update, 1);
        assertEquals("New City", result.getCity());
    }

    @Test
    void assignCoach_shouldSetCoach() {
        Student student = new Student(1);
        Coach coach = new Coach();
        coach.setId(2);

        when(studentRepository.findById(1)).thenReturn(Optional.of(student));
        when(coachService.findById(2)).thenReturn(coach);
        when(studentRepository.save(any())).thenReturn(student);

        Student result = studentService.assignCoach(1, 2);

        assertEquals(coach, result.getCoach());
    }
}
