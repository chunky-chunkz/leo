package ch.bbcag.backend.Time;

import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.student.StudentService;
import ch.bbcag.backend.time.TimeEntry;
import ch.bbcag.backend.time.TimeRepository;
import ch.bbcag.backend.time.TimeService;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;
import java.sql.Date;
import java.sql.Time;
import java.util.Optional;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

public class TimeServiceTest {

    @InjectMocks
    private TimeService timeService;

    @Mock
    private TimeRepository timeRepository;

    @Mock
    private StudentService studentService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void shouldFindTimeEntryById() {
        TimeEntry entry = new TimeEntry();
        entry.setId(1);

        when(timeRepository.findById(1)).thenReturn(Optional.of(entry));

        TimeEntry result = timeService.findById(1);

        assertEquals(1, result.getId());
    }

    @Test
    void shouldThrowExceptionIfTimeEntryNotFound() {
        when(timeRepository.findById(1)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> timeService.findById(1));
    }

    @Test
    void shouldCreateNewEntryIfNoExistingOnDate() {
        Student student = new Student();
        student.setId(1);

        TimeEntry entry = new TimeEntry();
        entry.setStudent(student);
        entry.setDate(Date.valueOf("2025-05-01"));
        entry.setStartDay(Time.valueOf("08:00:00"));
        entry.setStartLunch(Time.valueOf("12:00:00"));
        entry.setFinishLunch(Time.valueOf("13:00:00"));
        entry.setFinishDay(Time.valueOf("17:00:00"));

        when(studentService.findById(1)).thenReturn(student);
        when(timeRepository.findByStudentIdAndDate(1, Date.valueOf("2025-05-01"))).thenReturn(List.of());
        when(timeRepository.save(any())).thenReturn(entry);

        TimeEntry saved = timeService.create(entry);

        assertNotNull(saved);
        verify(timeRepository, times(1)).save(entry);
    }

    @Test
    void shouldHandleAbsenceWithZeroTimes() {
        Student student = new Student();
        student.setId(1);

        when(studentService.findById(1)).thenReturn(student);
        when(timeRepository.findByStudentIdAndDate(1, Date.valueOf("2025-05-01"))).thenReturn(List.of());

        // Mock: gib das gespeicherte Objekt zurück
        when(timeRepository.save(any(TimeEntry.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        TimeEntry saved = timeService.handleAbsence(1, Date.valueOf("2025-05-01"), 90, "Krank");

        assertNotNull(saved);
        assertEquals(90, saved.getAbsenceMinutes());
        assertEquals("00:00:00", saved.getStartDay().toString());
        assertEquals(90, saved.getTotalWorkMinutes());
    }
}
