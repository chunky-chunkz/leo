package ch.bbcag.backend.feedback;

import ch.bbcag.backend.grade.Grade;
import ch.bbcag.backend.grade.GradeRequestDTO;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FeedbackService {
    private final FeedbackRepository feedbackRepository;

    public FeedbackService(FeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }

    public List<Feedback> findAll() {
        return feedbackRepository.findAll();
    }

    public Feedback findById(Integer id) {
        return feedbackRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    }

    public Feedback insert(Feedback feedback) {
        return feedbackRepository.save(feedback);
    }

    public Feedback update(Feedback changingFeedback, Integer id) {
        Feedback existingFeedback = this.findById(id);
        mergeFeedbacks(existingFeedback, changingFeedback);
        return feedbackRepository.save(existingFeedback);
    }

    public void mergeFeedbacks(Feedback existing, Feedback changes) {
        if(changes.getTitle() != null) {
            existing.setTitle(changes.getTitle());
        }

        if(changes.getText() != null) {
            existing.setText(changes.getText());
        }

        if(changes.getDate() != null) {
            existing.setDate(changes.getDate());
        }

        if(changes.getCoach() != null) {
            existing.setCoach(changes.getCoach());
        }

        if(changes.getStudent() != null) {
            existing.setStudent(changes.getStudent());
        }

        if(changes.getGrade() != null) {
            existing.setGrade(changes.getGrade());
        }

        if(changes.getTime() != null) {
            existing.setTime(changes.getTime());
        }
    }

    public void deleteById(Integer id) {
        findById(id);
        feedbackRepository.deleteById(id);
    }

    public Feedback updateFeedback(Integer id) {
        Feedback feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Feedback not found with id: " + id));
        return feedbackRepository.save(feedback);
    }

    public Feedback createFeedback(FeedbackRequestDTO dto) {
        Feedback feedback = new Feedback();

        feedback.setTitle(dto.getTitle());
        feedback.setText(dto.getText());
        feedback.setDate(dto.getDate());

        return feedbackRepository.save(feedback);
    }

}
