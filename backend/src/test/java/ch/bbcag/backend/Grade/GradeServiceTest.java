package ch.bbcag.backend.Grade;

import ch.bbcag.backend.grade.Grade;
import ch.bbcag.backend.grade.GradeRepository;
import ch.bbcag.backend.grade.GradeService;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

public class GradeServiceTest {

    private GradeRepository gradeRepository;
    private GradeService gradeService;

    @BeforeEach
    void setUp() {
        gradeRepository = mock(GradeRepository.class);
        gradeService = new GradeService(gradeRepository);
    }

    @Test
    void testFindByIdExists() {
        Grade grade = new Grade();
        grade.setId(1);
        when(gradeRepository.findById(1)).thenReturn(Optional.of(grade));

        Grade result = gradeService.findById(1);
        assertEquals(1, result.getId());
    }

    @Test
    void testFindByIdNotFound() {
        when(gradeRepository.findById(1)).thenReturn(Optional.empty());
        assertThrows(EntityNotFoundException.class, () -> gradeService.findById(1));
    }

    @Test
    void testUpdateGrade() {
        Grade existing = new Grade();
        existing.setId(1);
        existing.setComment("Old");

        Grade changes = new Grade();
        changes.setComment("New");

        when(gradeRepository.findById(1)).thenReturn(Optional.of(existing));
        when(gradeRepository.save(any())).thenReturn(existing);

        Grade result = gradeService.update(changes, 1);
        assertEquals("New", result.getComment());
    }

    @Test
    void testDeleteGrade() {
        Grade grade = new Grade();
        grade.setId(1);
        when(gradeRepository.findById(1)).thenReturn(Optional.of(grade));

        gradeService.deleteById(1);
        verify(gradeRepository).deleteById(1);
    }
}
