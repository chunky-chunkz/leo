package ch.bbcag.backend.Feedback;


import ch.bbcag.backend.feedback.Feedback;
import ch.bbcag.backend.feedback.FeedbackRepository;
import ch.bbcag.backend.feedback.FeedbackService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class FeedbackServiceTest {

    @Mock
    private FeedbackRepository feedbackRepository;

    @InjectMocks
    private FeedbackService feedbackService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void shouldFindById() {
        Feedback feedback = new Feedback(1);
        when(feedbackRepository.findById(1)).thenReturn(Optional.of(feedback));

        Feedback result = feedbackService.findById(1);

        assertEquals(feedback, result);
    }

    @Test
    void shouldInsertFeedback() {
        Feedback feedback = new Feedback();
        when(feedbackRepository.save(feedback)).thenReturn(feedback);

        Feedback result = feedbackService.insert(feedback);

        assertEquals(feedback, result);
    }

    @Test
    void shouldUpdateFeedback() {
        Feedback original = new Feedback(1);
        original.setTitle("old");
        Feedback update = new Feedback();
        update.setTitle("new");

        when(feedbackRepository.findById(1)).thenReturn(Optional.of(original));
        when(feedbackRepository.save(original)).thenReturn(original);

        Feedback result = feedbackService.update(update, 1);

        assertEquals("new", result.getTitle());
    }

    @Test
    void shouldDeleteFeedback() {
        Feedback feedback = new Feedback(1);
        when(feedbackRepository.findById(1)).thenReturn(Optional.of(feedback));

        feedbackService.deleteById(1);

        verify(feedbackRepository).deleteById(1);
    }
}
