package ch.bbcag.backend.feedback;

import ch.bbcag.backend.feedback.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FeedbackRepository extends JpaRepository<Feedback, Integer> {
}
