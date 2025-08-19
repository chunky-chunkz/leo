package ch.bbcag.backend.Time;

import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.student.StudentService;
import ch.bbcag.backend.time.TimeController;
import ch.bbcag.backend.time.TimeEntry;
import ch.bbcag.backend.time.TimeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.sql.Date;
import java.sql.Time;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
public class TimeControllerTest {

    private MockMvc mockMvc;

    @Mock
    private TimeService timeService;

    @Mock
    private StudentService studentService;

    @InjectMocks
    private TimeController timeController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(timeController).build();
    }

    @Test
    void shouldReturnAllTimeEntries() throws Exception {
        TimeEntry entry = new TimeEntry();
        entry.setId(1);
        entry.setStartDay(Time.valueOf("08:00:00"));
        entry.setStartLunch(Time.valueOf("12:00:00"));
        entry.setFinishLunch(Time.valueOf("13:00:00"));
        entry.setFinishDay(Time.valueOf("17:00:00"));
        entry.setComment("Test entry");
        entry.setDate(Date.valueOf("2025-05-01"));
        entry.setStudent(new Student());
        entry.setTotalWorkMinutes(480);

        when(timeService.findAll()).thenReturn(List.of(entry));

        mockMvc.perform(get("/times"))
                .andExpect(status().isOk());
    }

    @Test
    void shouldReturnTimeEntryById() throws Exception {
        TimeEntry entry = new TimeEntry();
        entry.setId(1);
        entry.setStartDay(Time.valueOf("08:00:00"));
        entry.setStartLunch(Time.valueOf("12:00:00"));
        entry.setFinishLunch(Time.valueOf("13:00:00"));
        entry.setFinishDay(Time.valueOf("17:00:00"));
        entry.setComment("Test entry");
        entry.setDate(Date.valueOf("2025-05-01"));
        entry.setStudent(new Student());
        entry.setTotalWorkMinutes(480);

        when(timeService.findById(1)).thenReturn(entry);

        mockMvc.perform(get("/times/1"))
                .andExpect(status().isOk());
    }
}