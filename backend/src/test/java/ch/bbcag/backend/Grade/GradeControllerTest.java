package ch.bbcag.backend.Grade;

import ch.bbcag.backend.grade.*;
import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.student.StudentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

public class GradeControllerTest {

    private MockMvc mockMvc;
    private GradeService gradeService;
    private StudentService studentService;

    @BeforeEach
    void setUp() {
        gradeService = mock(GradeService.class);
        studentService = mock(StudentService.class);
        GradeController controller = new GradeController(gradeService, studentService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    @Test
    void shouldReturnGradeById() throws Exception {
        Grade grade = new Grade();
        grade.setId(1);
        grade.setSubject("Math");
        grade.setScore(BigDecimal.valueOf(5.5));
        grade.setDate(LocalDate.of(2024, 1, 1));
        grade.setType("Exam");
        grade.setWeight(BigDecimal.valueOf(1));
        grade.setComment("Well done");

        Student student = new Student();
        student.setId(10);
        grade.setStudent(student);

        when(gradeService.findById(1)).thenReturn(grade);

        mockMvc.perform(get("/grades/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subject").value("Math"))
                .andExpect(jsonPath("$.score").value(5.5));
    }

    @Test
    void shouldDeleteGrade() throws Exception {
        doNothing().when(gradeService).deleteById(1);

        mockMvc.perform(delete("/grades/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    void shouldFindByStudentId() throws Exception {
        Grade grade = new Grade();
        grade.setId(1);
        grade.setSubject("Math");
        grade.setScore(BigDecimal.valueOf(5.0));
        grade.setComment("Good");
        grade.setType("Exam");
        grade.setDate(LocalDate.now());
        grade.setWeight(BigDecimal.ONE);
        grade.setStudent(new Student());

        when(studentService.findById(2)).thenReturn(new Student());
        when(gradeService.findByStudentId(2)).thenReturn(List.of(grade));

        mockMvc.perform(get("/grades/student/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].subject").value("Math"));
    }
}
