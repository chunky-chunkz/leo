package ch.bbcag.backend.coach;

import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.student.StudentLightResponseDTO;
import ch.bbcag.backend.student.StudentMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;


@RestController
@RequestMapping(CoachController.PATH)
public class CoachController {
    public static final String PATH = "/coaches";

    private final CoachService coachService;

    public CoachController(CoachService coachService) {
        this.coachService = coachService;
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get an coach")
    @ApiResponses(value ={
            @ApiResponse(responseCode = "200", description = "Coach found",
                    content = @Content(schema = @Schema(implementation = CoachResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Coach not found",
                    content = @Content)
    })
    public ResponseEntity<?> findById(
            @Parameter(description = "Id of coach to get")
            @PathVariable("id") Integer id
    ) {
        try {
            Coach coach = coachService.findById(id);
            CoachResponseDTO response = CoachMapper.toResponseDTO(coach);
            return ResponseEntity.ok(response);
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Coach was not found");
        }
    }


    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a coach")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Coach was deleted successfully",
                    content = @Content),
            @ApiResponse(responseCode = "404", description = "Coach could not be deleted",
                    content = @Content)
    })
    public ResponseEntity<?> delete(
            @Parameter(description = "Id of coach to delete")
            @PathVariable("id") Integer id
    ) {
        try {
            coachService.deleteCoach(id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Coach was not found");
        }
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a coach")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Coach was updated successfully",
                    content = @Content(schema = @Schema(implementation = CoachResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Coach was not found",
                    content = @Content),
            @ApiResponse(responseCode = "409", description = "There was a conflict while updating the coach",
                    content = @Content)
    })
    public ResponseEntity<?> update(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "The coach to update")
            @RequestBody CoachRequestDTO updateCoachDTO,

            @Parameter(description = "Id of coach to update")
            @PathVariable Integer id) {
        try {
            Coach updateCoach = CoachMapper.fromRequestDTO(updateCoachDTO);
            Coach savedCoach = coachService.update(updateCoach, id);
            return ResponseEntity.ok(CoachMapper.toResponseDTO(savedCoach));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Coach could not be updated");
        }
    }    @GetMapping("/{id}/students")
    @Operation(summary = "Get students assigned to a coach")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Students found",
                    content = @Content(schema = @Schema(implementation = StudentLightResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Coach not found",
                    content = @Content)
    })
    public ResponseEntity<List<StudentLightResponseDTO>> getStudentsForCoach(
            @Parameter(description = "ID of coach to get students for")
            @PathVariable Integer id) {
        try {
            List<Student> students = coachService.getStudentsForCoach(id);
            List<StudentLightResponseDTO> studentDTOs = students.stream()
                    .map(StudentMapper::toLightResponseDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(studentDTOs);
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Coach not found");
        }
    }

}