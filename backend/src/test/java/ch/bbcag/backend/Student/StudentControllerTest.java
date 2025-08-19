package ch.bbcag.backend.Student;

import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.student.StudentController;
import ch.bbcag.backend.student.StudentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;


import static org.hamcrest.Matchers.is;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class StudentControllerTest {

    private StudentService studentService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        studentService = mock(StudentService.class);
        StudentController controller = new StudentController(studentService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    @Test
    void findById_shouldReturnStudent() throws Exception {
        Student student = new Student(1);
        student.setFirstName("Erëblin");
        student.setLastName("S.");

        when(studentService.findById(1)).thenReturn(student);

        mockMvc.perform(get("/students/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName", is("Erëblin")));
    }

    @Test
    void delete_shouldReturnNoContent() throws Exception {
        doNothing().when(studentService).deleteById(1);

        mockMvc.perform(delete("/students/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    void assignCoach_shouldReturnStudentWithCoach() throws Exception {
        Student student = new Student(1);
        Coach coach = new Coach();
        coach.setId(2);
        student.setCoach(coach);

        when(studentService.assignCoach(1, 2)).thenReturn(student);

        mockMvc.perform(put("/students/1/assign-coach/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.coach.id", is(2)));
    }
}
