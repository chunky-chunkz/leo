package ch.bbcag.backend.time;

import ch.bbcag.backend.student.StudentService;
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
@RequestMapping(TimeController.PATH)
public class TimeController {
    public static final String PATH = "/times";

    private final TimeService timeService;
    private final StudentService studentService;

    public TimeController(TimeService timeService, StudentService studentService) {
        this.timeService = timeService;
        this.studentService = studentService;
    }

    @GetMapping
    @Operation(summary = "Get all time entries")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Time entries found",
                    content = @Content(schema = @Schema(implementation = TimeResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "No time entries found",
                    content = @Content)
    })
    public ResponseEntity<?> findAll() {
        List<TimeEntry> entries = timeService.findAll();
        if (entries.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Keine Einträge gefunden");
        }
        List<TimeResponseDTO> response = entries.stream()
                .map(TimeMapper::toResponseDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a time entry by ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Time entry found",
                    content = @Content(schema = @Schema(implementation = TimeResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Time entry not found",
                    content = @Content)
    })
    public ResponseEntity<?> findById(@PathVariable Integer id) {
        try {
            TimeEntry timeEntry = timeService.findById(id);
            return ResponseEntity.ok(TimeMapper.toResponseDTO(timeEntry));
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Zeit-Eintrag nicht gefunden");
        }
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a time entry")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Time entry deleted"),
            @ApiResponse(responseCode = "404", description = "Time entry not found")
    })
    public ResponseEntity<?> delete(@PathVariable Integer id) {
        try {
            timeService.delete(id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Zeit-Eintrag nicht gefunden");
        }
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a time entry")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Time entry updated",
                    content = @Content(schema = @Schema(implementation = TimeResponseDTO.class))),
            @ApiResponse(responseCode = "400", description = "Invalid input"),
            @ApiResponse(responseCode = "404", description = "Time entry or student not found")
    })
    public ResponseEntity<?> update(
            @Valid @RequestBody TimeRequestDTO dto,
            @PathVariable Integer id) {
        try {
            var student = studentService.findById(dto.getStudentId());
            var entry = TimeMapper.fromRequestDTO(dto, student);
            var saved = timeService.update(id, entry);
            return ResponseEntity.ok(TimeMapper.toResponseDTO(saved));
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Zeit-Eintrag oder Student nicht gefunden");
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ungültige Eingaben");
        }    }

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Create a new time entry")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Time entry created",
                    content = @Content(schema = @Schema(implementation = TimeResponseDTO.class))),
            @ApiResponse(responseCode = "400", description = "Invalid input or time entry already exists for this date"),
            @ApiResponse(responseCode = "404", description = "Student not found")
    })
    public ResponseEntity<?> create(@Valid @RequestBody TimeRequestDTO dto) {
        try {
            var student = studentService.findById(dto.getStudentId());
            var entry = TimeMapper.fromRequestDTO(dto, student);
            var saved = timeService.create(entry);
            return ResponseEntity.status(HttpStatus.CREATED).body(TimeMapper.toResponseDTO(saved));
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student nicht gefunden");
        } catch (IllegalStateException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ungültige Eingaben");
        }
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get time entries for a student")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Time entries found",
                    content = @Content(schema = @Schema(implementation = TimeResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Student not found",
                    content = @Content)
    })
    public ResponseEntity<?> findByStudentId(@PathVariable Integer studentId) {
        try {
            studentService.findById(studentId);
            List<TimeEntry> entries = timeService.findByStudentId(studentId);
            List<TimeResponseDTO> response = entries.stream()
                    .map(TimeMapper::toResponseDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (EntityNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student nicht gefunden");
        }
    }
}
