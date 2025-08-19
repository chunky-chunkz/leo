package ch.bbcag.backend.Coach;

import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.coach.CoachRepository;
import ch.bbcag.backend.coach.CoachService;
import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.student.StudentRepository;
import ch.bbcag.backend.user.User;
import ch.bbcag.backend.user.UserService;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CoachServiceTest {

    private CoachRepository coachRepository;
    private UserService userService;
    private StudentRepository studentRepository;
    private CoachService coachService;

    @BeforeEach
    void setUp() {
        coachRepository = mock(CoachRepository.class);
        userService = mock(UserService.class);
        studentRepository = mock(StudentRepository.class);
        coachService = new CoachService(coachRepository, userService, studentRepository);
    }

    @Test
    void testFindById_CoachExists() {
        Coach coach = new Coach();
        coach.setId(1);
        when(coachRepository.findById(1)).thenReturn(Optional.of(coach));

        Coach result = coachService.findById(1);
        assertEquals(1, result.getId());
    }

    @Test
    void testFindById_CoachNotFound() {
        when(coachRepository.findById(1)).thenReturn(Optional.empty());
        assertThrows(EntityNotFoundException.class, () -> coachService.findById(1));
    }

    @Test
    void testDeleteCoach() {
        Coach coach = new Coach();
        coach.setId(1);
        when(coachRepository.findById(1)).thenReturn(Optional.of(coach));
        when(studentRepository.findByCoachId(1)).thenReturn(List.of());

        coachService.deleteCoach(1);

        verify(coachRepository).delete(coach);
    }

    @Test
    void testUpdateCoach() {
        Coach oldCoach = new Coach();
        oldCoach.setId(1);
        oldCoach.setCity("Old City");

        Coach changes = new Coach();
        changes.setCity("New City");

        when(coachRepository.findById(1)).thenReturn(Optional.of(oldCoach));
        when(coachRepository.save(any())).thenReturn(oldCoach);

        Coach result = coachService.update(changes, 1);

        assertEquals("New City", result.getCity());
    }
}
