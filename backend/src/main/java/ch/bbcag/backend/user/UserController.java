package ch.bbcag.backend.user;

import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.coach.CoachMapper;
import ch.bbcag.backend.coach.CoachResponseDTO;
import ch.bbcag.backend.student.Student;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import jakarta.annotation.security.PermitAll;
import jakarta.validation.Valid;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import ch.bbcag.backend.coach.CoachService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping(UserController.PATH)
public class UserController {
    private static final Logger logger = LoggerFactory.getLogger(UserController.class);
    public static final String PATH = "/users";

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final CoachService coachService;

    public UserController(UserService userService, AuthenticationManager authenticationManager, CoachService coachService) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.coachService = coachService;
    }


    @PostMapping("/signin")
    @PermitAll
    @SecurityRequirements
    public ResponseEntity<?> signIn(@Valid @RequestBody UserSignInDTO userSignInDTO) {
        logger.debug("Attempting to sign in user with email: {}", userSignInDTO.getEmail());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(userSignInDTO.getEmail(), userSignInDTO.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        User user = (User) authentication.getPrincipal();
        String token = userService.generateToken(user);
        TokenResponseDTO dto = UserMapper.toDTO(user, token);
        return ResponseEntity.ok(dto);
    }


    @PostMapping("/signup-student")
    @PermitAll
    @SecurityRequirements
    public ResponseEntity<?> signUpStudent(@Valid @RequestBody UserStudentRequestDTO dto) {
        if (userService.existsByEmailOrUsername(dto.getUsername(), dto.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }

        User user = new User();
        user.setUsername(dto.getUsername());
        user.setPassword(dto.getPassword());
        user.setEmail(dto.getEmail());
        user.setRole(Role.STUDENT);

        Student student = new Student();

        student.setFirstName(dto.getFirstName());
        student.setLastName(dto.getLastName());
        student.setCompany(dto.getCompany());
        student.setPostnumber(dto.getPostnumber());
        student.setCity(dto.getCity());
        student.setSchoolClass(dto.getSchoolClass());
        student.setBirthdate(dto.getBirthdate());
        student.setBms(dto.isBms());
        student.setUser(user);
        user.setStudent(student);


        User created = userService.create(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(UserMapper.toDTO(created));
    }    @PostMapping("/signup-coach")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new coach with user details")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Coach and user details were added successfully",
                    content = @Content(schema = @Schema(implementation = CoachResponseDTO.class))),
            @ApiResponse(responseCode = "409", description = "There was a conflict while creating the coach",
                    content = @Content),
            @ApiResponse(responseCode = "400", description = "Invalid request data",
                    content = @Content),
            @ApiResponse(responseCode = "403", description = "Forbidden - Admin role required",
                    content = @Content)
    })
    public ResponseEntity<?> insertWithUser(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "The new coach and user details to create")
            @Valid @RequestBody UserCoachRequestDTO newCoachDTO
    ) {
        try {
            logger.info("Attempting to create coach with username: {}", newCoachDTO.getUsername());
            
            // Check if user already exists
            if (userService.existsByEmailOrUsername(newCoachDTO.getUsername(), newCoachDTO.getEmail())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Username or email already exists");
            }
            
            // Validate required fields
            if (newCoachDTO.getBirthdate() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Birthdate cannot be null");
            }
            
            if (newCoachDTO.getCity() == null || newCoachDTO.getCity().trim().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "City cannot be null or empty");
            }
            
            if (newCoachDTO.getTeam() == null || newCoachDTO.getTeam().trim().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Team cannot be null or empty");
            }
            
            if (newCoachDTO.getSpecialization() == null || newCoachDTO.getSpecialization().trim().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Specialization cannot be null or empty");
            }
            
            if (newCoachDTO.getPhone() == null || newCoachDTO.getPhone().trim().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phone cannot be null or empty");
            }
              logger.info("All validation passed, creating coach");
            // Log the full DTO for debugging
            logger.info("Coach data being sent to service: username={}, email={}, birthdate={}, city={}, team={}, specialization={}, phone={}",
                newCoachDTO.getUsername(), 
                newCoachDTO.getEmail(),
                newCoachDTO.getBirthdate(),
                newCoachDTO.getCity(),
                newCoachDTO.getTeam(),
                newCoachDTO.getSpecialization(),
                newCoachDTO.getPhone());
                
            Coach savedCoach = coachService.createCoach(newCoachDTO);
            logger.info("Coach created successfully with ID: {}", savedCoach.getId());
            
            return ResponseEntity.status(HttpStatus.CREATED).body(CoachMapper.toResponseDTO(savedCoach));        } catch (DataIntegrityViolationException e) {
            logger.error("Data integrity violation creating coach: {}", e.getMessage(), e);
            // Extract more helpful information from the exception
            String errorMessage = e.getMostSpecificCause() != null ? 
                e.getMostSpecificCause().getMessage() : 
                e.getMessage();
            logger.error("Detailed error: {}", errorMessage);
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Coach could not be created: " + errorMessage);
        } catch (Exception e) {
            logger.error("Unexpected error creating coach: {}", e.getMessage(), e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error creating coach: " + e.getMessage());
        }
    }
    
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    @Operation(summary = "Get all users grouped by role")
    public ResponseEntity<Map<String, List<UserResponseDTO>>> getAllUsers() {
        Map<String, List<UserResponseDTO>> usersByRole = new HashMap<>();
        
        // Alle Benutzer mit Rolle STUDENT abrufen
        List<UserResponseDTO> students = userService.findByRole(Role.STUDENT).stream()
                .map(UserMapper::toDTO)
                .collect(Collectors.toList());
        usersByRole.put("students", students);
        
        // Alle Benutzer mit Rolle COACH abrufen
        List<UserResponseDTO> coaches = userService.findByRole(Role.COACH).stream()
                .map(UserMapper::toDTO)
                .collect(Collectors.toList());
        usersByRole.put("coaches", coaches);
        
        return ResponseEntity.ok(usersByRole);
    }
}

