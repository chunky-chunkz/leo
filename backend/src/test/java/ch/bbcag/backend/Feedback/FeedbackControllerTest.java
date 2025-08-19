package ch.bbcag.backend.Feedback;

import ch.bbcag.backend.coach.CoachService;
import ch.bbcag.backend.feedback.Feedback;
import ch.bbcag.backend.feedback.FeedbackController;
import ch.bbcag.backend.feedback.FeedbackService;
import ch.bbcag.backend.grade.GradeService;
import ch.bbcag.backend.student.StudentService;
import ch.bbcag.backend.time.TimeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

public class FeedbackControllerTest {

    @Mock
    private FeedbackService feedbackService;
    @Mock
    private StudentService studentService;
    @Mock
    private CoachService coachService;
    @Mock
    private GradeService gradeService;
    @Mock
    private TimeService timeService;

    @InjectMocks
    private FeedbackController feedbackController;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void shouldReturnFeedbackById() {
        Feedback feedback = new Feedback(1);
        when(feedbackService.findById(1)).thenReturn(feedback);

        ResponseEntity<?> response = feedbackController.findById(1);

        assertEquals(HttpStatus.OK, response.getStatusCode());
    }

    @Test
    void shouldDeleteFeedback() {
        doNothing().when(feedbackService).deleteById(1);

        ResponseEntity<?> response = feedbackController.delete(1);

        assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
    }
}

