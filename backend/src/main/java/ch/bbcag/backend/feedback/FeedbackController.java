package ch.bbcag.backend.feedback;


import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.coach.CoachService;
import ch.bbcag.backend.grade.Grade;
import ch.bbcag.backend.grade.GradeService;
import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.student.StudentService;
import ch.bbcag.backend.time.TimeEntry;
import ch.bbcag.backend.time.TimeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping(path = FeedbackController.PATH)
public class FeedbackController {
    public static final String PATH = "/feedbacks";

    private final FeedbackService feedbackService;
    private final StudentService studentService;
    private final CoachService coachService;
    private final GradeService gradeService;
    private final TimeService timeService;


    public FeedbackController(FeedbackService feedbackService, StudentService studentService, CoachService coachService, GradeService gradeService, TimeService timeService) {
        this.feedbackService = feedbackService;
        this.studentService = studentService;
        this.coachService = coachService;
        this.gradeService = gradeService;
        this.timeService = timeService;
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a Feedback")
    @ApiResponses(value ={
            @ApiResponse(responseCode = "200", description = "Feedback found",
                content = @Content(schema = @Schema(implementation = FeedbackResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Feedback not found",
                content = @Content)
    })
    public ResponseEntity<?> findById(
            @Parameter(description = "Id of feedback to get")
            @PathVariable("id") Integer id
    ) {

        try {
            Feedback feedback = feedbackService.findById(id);
            return ResponseEntity.ok(FeedbackMapper.toResponseDTO(feedback));
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Feedback not found");
        }
    }

//    @PostMapping
//    @Operation(summary = "Create a new Feedback")
//    @ApiResponses(value = {
//            @ApiResponse(responseCode = "201", description = "Feedback was added successfully",
//                content = @Content(schema = @Schema(implementation = FeedbackResponseDTO.class))),
//            @ApiResponse(responseCode = "409", description = "There was a conflict while creating the feedback",
//                content = @Content)
//    })
//    public ResponseEntity<?> insert(
//            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "The new feedback to create")
//            @Valid @RequestBody FeedbackRequestDTO newFeedbackDTO
//    ) {
//        try {
//            Feedback newFeedback = FeedbackMapper.fromRequestDTO(newFeedbackDTO);
//
//            Student student = studentService.findById(newFeedbackDTO.getStudentId());
//            Coach coach = coachService.findById(newFeedbackDTO.getCoachId());
//
//            newFeedback.setStudent(student);
//            newFeedback.setCoach(coach);
//
//            Feedback savedFeedback = feedbackService.insert(newFeedback);
//            return ResponseEntity.status(HttpStatus.CREATED).body(FeedbackMapper.toResponseDTO(savedFeedback));
//        } catch (DataIntegrityViolationException e) {
//            throw new ResponseStatusException(HttpStatus.CONFLICT, "Feedback could not be created");
//        }
//    }

    @PostMapping("/students/{studentId}/grades/{gradeId}")
    @Operation(summary = "Create a Feedback for a Grade")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Feedback for grade was added successfully",
                    content = @Content(schema = @Schema(implementation = FeedbackResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Grade, student, or coach not found",
                    content = @Content),
            @ApiResponse(responseCode = "409", description = "There was a conflict while creating the feedback",
                    content = @Content)
    })
    public ResponseEntity<?> insertFeedbackForGrade(
            @PathVariable Integer gradeId,
            @Valid @RequestBody FeedbackRequestDTO newFeedbackDTO
    ) {
        try {
            Feedback feedback = FeedbackMapper.fromRequestDTO(newFeedbackDTO);

            Student student = studentService.findById(newFeedbackDTO.getStudentId());
            Coach coach = coachService.findById(newFeedbackDTO.getCoachId());
            Grade grade = gradeService.findById(gradeId);

            feedback.setStudent(student);
            feedback.setCoach(coach);
            feedback.setGrade(grade);

            Feedback savedFeedback = feedbackService.insert(feedback);
            return ResponseEntity.status(HttpStatus.CREATED).body(FeedbackMapper.toResponseDTO(savedFeedback));

        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Grade, student or coach not found");
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Feedback could not be created");
        }
    }


    @PostMapping("/students/{studentId}/time/{timeId}")
    @Operation(summary = "Create a Feedback for a Time")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Feedback for time was added successfully",
                    content = @Content(schema = @Schema(implementation = FeedbackResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Time, student, or coach not found",
                    content = @Content),
            @ApiResponse(responseCode = "409", description = "There was a conflict while creating the feedback",
                    content = @Content)
    })
    public ResponseEntity<?> insertFeedbackForTime(
            @PathVariable Integer timeId,
            @Valid @RequestBody FeedbackRequestDTO newFeedbackDTO
    ) {
        try {
            Feedback feedback = FeedbackMapper.fromRequestDTO(newFeedbackDTO);

            Student student = studentService.findById(newFeedbackDTO.getStudentId());
            Coach coach = coachService.findById(newFeedbackDTO.getCoachId());
            TimeEntry time = timeService.findById(timeId);

            feedback.setStudent(student);
            feedback.setCoach(coach);
            feedback.setTime(time);

            Feedback savedFeedback = feedbackService.insert(feedback);
            return ResponseEntity.status(HttpStatus.CREATED).body(FeedbackMapper.toResponseDTO(savedFeedback));

        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Time, student or coach not found");
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Feedback could not be created");
        }
    }



    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a feedback")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Feedback was deleted successfully",
                content = @Content),
            @ApiResponse(responseCode = "404", description = "Feedback could not be deleted",
                content = @Content)
    })
    public ResponseEntity<?> delete(
            @Parameter(description = "Id of feedback to delete")
            @PathVariable("id") Integer id
    ) {
        try {
            feedbackService.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Feedback not found");
        }
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a feedback")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Feedback was updated successfully",
                content = @Content(schema = @Schema(implementation = FeedbackResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Feedback was not found",
                    content = @Content),
            @ApiResponse(responseCode = "409", description = "There was a conflict while updating the feedback",
                    content = @Content)
    })
    public ResponseEntity<?> update(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "The feedback to update")
            @RequestBody FeedbackRequestDTO updateFeedbackDTO,

            @Parameter(description = "Id of feedback to update")
            @PathVariable Integer id) {
        try {
            Feedback feedback = feedbackService.findById(id);
            Feedback updateFeedback = FeedbackMapper.fromRequestDTO(updateFeedbackDTO);
            Feedback savedFeedback = feedbackService.update(updateFeedback, id);
            return ResponseEntity.ok(FeedbackMapper.toResponseDTO(savedFeedback));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Feedback could not be updated");
        }
    }

}
