package ch.bbcag.backend.feedback;

import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.student.Student;

public class FeedbackMapper {

    public static FeedbackResponseDTO toResponseDTO(Feedback feedback) {
        FeedbackResponseDTO feedbackResponseDTO = new FeedbackResponseDTO();

        feedbackResponseDTO.setId(feedback.getId());
        feedbackResponseDTO.setDate(feedback.getDate());
        feedbackResponseDTO.setPoint(feedback.getPoint());
        feedbackResponseDTO.setTitle(feedback.getTitle());
        feedbackResponseDTO.setText(feedback.getText());

        return feedbackResponseDTO;
    }

    public static Feedback fromRequestDTO(FeedbackRequestDTO feedbackRequestDTO) {
        Feedback feedback = new Feedback();

        feedback.setDate(feedbackRequestDTO.getDate());
        feedback.setPoint(feedbackRequestDTO.getPoint());
        feedback.setTitle(feedbackRequestDTO.getTitle());
        feedback.setText(feedbackRequestDTO.getText());


        return feedback;
    }
}
