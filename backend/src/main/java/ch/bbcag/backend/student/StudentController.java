package ch.bbcag.backend.student;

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
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping(path = StudentController.PATH)
public class StudentController {
    public static final String PATH = "/students";

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    @Operation(summary = "Get all students")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "All students found",
                    content = @Content(schema = @Schema(implementation = StudentResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "No students found",
                    content = @Content)
    })
    public ResponseEntity<?> findAll() {
        try {
            List<Student> students = studentService.findAll();
            if (students.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No students found");
            }
            List<StudentResponseDTO> responseDTOs = students.stream()
                    .map(StudentMapper::toResponseDTO)
                    .toList();
            return ResponseEntity.ok(responseDTOs);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Could not retrieve students");
        }
    }


    @GetMapping("/{id}")
    @Operation(summary = "Get an student")
    @ApiResponses(value ={
            @ApiResponse(responseCode = "200", description = "Student found",
                    content = @Content(schema = @Schema(implementation = StudentResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Student not found",
                    content = @Content)
    })
    public ResponseEntity<?> findById(
            @Parameter(description = "Id of student to get")
            @PathVariable("id") Integer id
    ) {
        try {
            Student student = studentService.findById(id);
            return ResponseEntity.ok(StudentMapper.toResponseDTO(student));
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student was not found");
        }
    }

    @GetMapping("/by-user/{userId}")
    @Operation(summary = "Get student by user ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Student found",
                    content = @Content(schema = @Schema(implementation = StudentResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Student not found",
                    content = @Content)
    })
    public ResponseEntity<StudentResponseDTO> findByUserId(
            @Parameter(description = "ID of user to find student for")
            @PathVariable Integer userId) {
        try {
            Student student = studentService.findByUserId(userId);
            return ResponseEntity.ok(StudentMapper.toResponseDTO(student));
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student nicht gefunden");
        }
    }


    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a student")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Student was deleted successfully",
                    content = @Content),
            @ApiResponse(responseCode = "404", description = "Student could not be deleted",
                    content = @Content)
    })
    public ResponseEntity<?> delete(
            @Parameter(description = "Id of student to delete")
            @PathVariable("id") Integer id
    ) {
        try {
            studentService.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student was not found");
        }
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a student")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Student was updated successfully",
                    content = @Content(schema = @Schema(implementation = StudentResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Student was not found",
                    content = @Content),
            @ApiResponse(responseCode = "409", description = "There was a conflict while updating the student",
                    content = @Content)
    })
    public ResponseEntity<?> update(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "The student to update")
            @RequestBody StudentRequestDTO updateStudentDTO,

            @Parameter(description = "Id of student to update")
            @PathVariable Integer id) {
        try {
            Student updateStudent = StudentMapper.fromRequestDTO(updateStudentDTO);
            Student savedStudent = studentService.update(updateStudent, id);
            return ResponseEntity.ok(StudentMapper.toResponseDTO(savedStudent));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Student could not be updated");
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{studentId}/assign-coach/{coachId}")
    @Operation(summary = "Assign a coach to a student")
    public ResponseEntity<StudentResponseDTO> assignCoach(
            @PathVariable Integer studentId,
            @PathVariable Integer coachId) {
        Student student = studentService.assignCoach(studentId, coachId);
        return ResponseEntity.ok(StudentMapper.toResponseDTO(student));
    }

}
