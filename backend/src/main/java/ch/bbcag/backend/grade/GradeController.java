package ch.bbcag.backend.grade;


import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.student.StudentService;
import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.coach.CoachService;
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
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping(path = GradeController.PATH)
public class GradeController {
    public static final String PATH = "/grades";

    private final GradeService gradeService;
    private final StudentService studentService;
    private final CoachService coachService;

    public GradeController(GradeService gradeService, StudentService studentService, CoachService coachService) {
        this.gradeService = gradeService;
        this.studentService = studentService;
        this.coachService = coachService;
    }    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STUDENT') or hasRole('COACH')")
    @Operation(summary = "Get a grade")
    @ApiResponses(value ={
            @ApiResponse(responseCode = "200", description = "Grade found",
                    content = @Content(schema = @Schema(implementation = GradeResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Grade not found",
                    content = @Content)
    })
    public ResponseEntity<?> findById(
            @Parameter(description = "Id of grade to get")
            @PathVariable("id") Integer id
    ) {
        try {
            Grade grade = gradeService.findById(id);
            return ResponseEntity.ok(GradeMapper.toResponseDTO(grade));
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Grade was not found");
        }
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('STUDENT')")
    @Operation(summary = "Create a new grade")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Grade was added successfully",
                    content = @Content(schema = @Schema(implementation = GradeResponseDTO.class))),
            @ApiResponse(responseCode = "409", description = "There was a conflict while creating the grade",
                    content = @Content)
    })
    public ResponseEntity<?> insert(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "The new grade to create")
            @Valid @RequestBody GradeRequestDTO newGradeDTO
    ) {
        try {
            Student student = studentService.findById(newGradeDTO.getStudentId());
            Grade newGrade = GradeMapper.fromRequestDTO(newGradeDTO, student);
            Grade savedGrade = gradeService.insert(newGrade);
            return ResponseEntity.status(HttpStatus.CREATED).body(GradeMapper.toResponseDTO(savedGrade));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Grade could not be created");
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a grade")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Grade was deleted successfully",
                    content = @Content),
            @ApiResponse(responseCode = "404", description = "Grade could not be deleted",
                    content = @Content)
    })
    public ResponseEntity<?> delete(
            @Parameter(description = "Id of grade to delete")
            @PathVariable("id") Integer id
    ) {
        try {
            gradeService.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Grade was not found");
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STUDENT')")
    @Operation(summary = "Update a grade")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Grade was updated successfully",
                    content = @Content(schema = @Schema(implementation = GradeResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Grade was not found",
                    content = @Content),
            @ApiResponse(responseCode = "409", description = "There was a conflict while updating the grade",
                    content = @Content)
    })
    public ResponseEntity<?> update(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "The grade to update")
            @RequestBody GradeRequestDTO updateGradeDTO,

            @Parameter(description = "Id of grade to update")
            @PathVariable Integer id) {
        try {
            Student student = studentService.findById(updateGradeDTO.getStudentId());
            Grade updateGrade = GradeMapper.fromRequestDTO(updateGradeDTO, student);
            Grade savedGrade = gradeService.update(updateGrade, id);
            return ResponseEntity.ok(GradeMapper.toResponseDTO(savedGrade));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Grade could not be updated");
        }
    }    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STUDENT') or hasRole('COACH')")
    @Operation(summary = "Get grades for a student")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Grades found",
                    content = @Content(schema = @Schema(implementation = GradeResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Student not found",
                    content = @Content),
            @ApiResponse(responseCode = "403", description = "Access denied - coach not assigned to this student",
                    content = @Content)
    })
    public ResponseEntity<List<GradeResponseDTO>> findByStudentId(
            @Parameter(description = "ID of student to find grades for")
            @PathVariable Integer studentId,
            @RequestParam(required = false) Integer coachId) {
        try {
            Student student = studentService.findById(studentId);

            // If a coach is requesting and coachId is provided, validate access
            if (coachId != null && !isStudentAssignedToCoach(studentId, coachId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, 
                    "Coach is not authorized to view grades for this student");
            }

            List<Grade> grades = gradeService.findByStudentId(studentId);
            List<GradeResponseDTO> dtos = grades.stream()
                    .map(GradeMapper::toResponseDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student nicht gefunden");
        }
    }

    // Coach-specific endpoints
    @PostMapping("/coach")
    @PreAuthorize("hasRole('COACH')")
    @Operation(summary = "Create a new grade as coach")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Grade was added successfully by coach",
                    content = @Content(schema = @Schema(implementation = GradeResponseDTO.class))),
            @ApiResponse(responseCode = "403", description = "Coach not authorized for this student",
                    content = @Content),
            @ApiResponse(responseCode = "409", description = "There was a conflict while creating the grade",
                    content = @Content)
    })
    public ResponseEntity<?> createGradeAsCoach(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "The new grade to create")
            @Valid @RequestBody CoachGradeRequestDTO newGradeDTO
    ) {
        try {
            // Validate that coach can access this student
            if (!isStudentAssignedToCoach(newGradeDTO.getStudentId(), newGradeDTO.getCoachId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, 
                    "Coach is not authorized to create grades for this student");
            }

            Student student = studentService.findById(newGradeDTO.getStudentId());
            Grade newGrade = GradeMapper.fromCoachRequestDTO(newGradeDTO, student);
            Grade savedGrade = gradeService.insert(newGrade);
            return ResponseEntity.status(HttpStatus.CREATED).body(GradeMapper.toResponseDTO(savedGrade));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Grade could not be created");
        }
    }

    @PutMapping("/coach/{gradeId}")
    @PreAuthorize("hasRole('COACH')")
    @Operation(summary = "Update a grade as coach")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Grade was updated successfully by coach",
                    content = @Content(schema = @Schema(implementation = GradeResponseDTO.class))),
            @ApiResponse(responseCode = "403", description = "Coach not authorized for this student",
                    content = @Content),
            @ApiResponse(responseCode = "404", description = "Grade was not found",
                    content = @Content),
            @ApiResponse(responseCode = "409", description = "There was a conflict while updating the grade",
                    content = @Content)
    })
    public ResponseEntity<?> updateGradeAsCoach(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "The grade to update")
            @Valid @RequestBody CoachGradeRequestDTO updateGradeDTO,
            @Parameter(description = "Id of grade to update")
            @PathVariable Integer gradeId) {
        try {
            // First check if grade exists and get the current student
            Grade existingGrade = gradeService.findById(gradeId);
            
            // Validate that coach can access this student
            if (!isStudentAssignedToCoach(existingGrade.getStudent().getId(), updateGradeDTO.getCoachId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, 
                    "Coach is not authorized to update grades for this student");
            }

            Student student = studentService.findById(updateGradeDTO.getStudentId());
            Grade updateGrade = GradeMapper.fromCoachRequestDTO(updateGradeDTO, student);
            Grade savedGrade = gradeService.update(updateGrade, gradeId);
            return ResponseEntity.ok(GradeMapper.toResponseDTO(savedGrade));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Grade could not be updated");
        }
    }

    @GetMapping("/coach/{coachId}/students")
    @PreAuthorize("hasRole('COACH')")
    @Operation(summary = "Get all grades for coach's assigned students")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Grades found",
                    content = @Content(schema = @Schema(implementation = GradeResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Coach not found",
                    content = @Content)
    })
    public ResponseEntity<List<GradeResponseDTO>> getGradesForCoachStudents(
            @Parameter(description = "ID of coach to get student grades for")
            @PathVariable Integer coachId) {
        try {
            Coach coach = coachService.findById(coachId);
            List<Student> students = coach.getStudents();
            
            List<Grade> allGrades = students.stream()
                    .flatMap(student -> gradeService.findByStudentId(student.getId()).stream())
                    .collect(Collectors.toList());
                    
            List<GradeResponseDTO> dtos = allGrades.stream()
                    .map(GradeMapper::toResponseDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Coach not found");
        }
    }

    /**
     * Helper method to validate if a student is assigned to a coach
     */
    private boolean isStudentAssignedToCoach(Integer studentId, Integer coachId) {
        try {
            Student student = studentService.findById(studentId);
            return student.getCoach() != null && student.getCoach().getId().equals(coachId);
        } catch (EntityNotFoundException e) {
            return false;
        }
    }
}
