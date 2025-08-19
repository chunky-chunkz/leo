package ch.bbcag.backend.coach;

import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.user.*;
import ch.bbcag.backend.common.DuplicateEntryException;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import ch.bbcag.backend.student.StudentRepository;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@Service
public class CoachService {
    private static final Logger logger = LoggerFactory.getLogger(CoachService.class);
    private final CoachRepository coachRepository;
    private final UserService userService;
    private final StudentRepository studentRepository;



    public CoachService(CoachRepository coachRepository, UserService userService, StudentRepository studentRepository) {
        this.coachRepository = coachRepository;
        this.userService = userService;
        this.studentRepository = studentRepository;
    }

    public List<Coach> findAll() {
        return coachRepository.findAll();
    }

    public Coach findById(Integer id) {
        return coachRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    }

    public Coach insert(Coach coach) {
        return coachRepository.save(coach);
    }

    public Coach update(Coach changingCoach, Integer id) {
        Coach existingCoach = this.findById(id);
        mergeCoaches(existingCoach, changingCoach); // 👉 Hier wird sie aufgerufen
        return coachRepository.save(existingCoach);
    }

    private void mergeCoaches(Coach existing, Coach changes) {
        if (changes.getBirthdate() != null) {
            existing.setBirthdate(changes.getBirthdate());
        }
        if (changes.getCity() != null) {
            existing.setCity(changes.getCity());
        }
        if (changes.getTeam() != null) {
            existing.setTeam(changes.getTeam());
        }
        if (changes.getSpecialization() != null) {
            existing.setSpecialization(changes.getSpecialization());
        }
        if (changes.getPhone() != null) {
            existing.setPhone(changes.getPhone());
        }
    }

    public void deleteById(Integer id) {
        findById(id);
        coachRepository.deleteById(id);
    }


    @Transactional
    public void deleteCoach(Integer id) {
        Coach coach = coachRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Coach not found"));

        List<Student> students = studentRepository.findByCoachId(id);
        for (Student student : students) {
            student.setCoach(null);
        }
        studentRepository.saveAll(students); // Wichtig: Änderungen an den Studenten speichern

        coachRepository.delete(coach);
    }

    public Coach updateCoach(Integer id, CoachRequestDTO dto) {
        Coach coach = coachRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Coach not found with id: " + id));

        coach.setBirthdate(dto.getBirthdate());
        coach.setCity(dto.getCity());
        coach.setTeam(dto.getTeam());

        return coachRepository.save(coach);
    }
      private void validateUserData(UserCoachRequestDTO dto) {
        if (dto == null) {
            throw new IllegalArgumentException("Coach request data cannot be null");
        }
        
        // Validate user fields
        if (dto.getUsername() == null || dto.getUsername().trim().isEmpty()) {
            throw new IllegalArgumentException("Username is required");
        }
        if (dto.getEmail() == null || dto.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }
        if (dto.getPassword() == null || dto.getPassword().trim().isEmpty()) {
            throw new IllegalArgumentException("Password is required");
        }
        
        // Validate coach specific fields
        if (dto.getBirthdate() == null) {
            throw new IllegalArgumentException("Birthdate is required");
        }
        if (dto.getCity() == null || dto.getCity().trim().isEmpty()) {
            throw new IllegalArgumentException("City is required");
        }
        if (dto.getTeam() == null || dto.getTeam().trim().isEmpty()) {
            throw new IllegalArgumentException("Team is required");
        }
        if (dto.getSpecialization() == null || dto.getSpecialization().trim().isEmpty()) {
            throw new IllegalArgumentException("Specialization is required");
        }
        if (dto.getPhone() == null || dto.getPhone().trim().isEmpty()) {
            throw new IllegalArgumentException("Phone is required");
        }
    }

    private void cleanupOrphanedUser(User user) {
        if (user != null && user.getId() != null) {
            logger.info("Cleaning up orphaned user with ID: {}", user.getId());
            try {
                userService.deleteById(user.getId());
            } catch (Exception cleanupEx) {
                logger.error("Error while cleaning up orphaned user: {}", cleanupEx.getMessage(), cleanupEx);
            }
        }
    }    @Transactional
    public Coach createCoach(UserCoachRequestDTO dto) {
        logger.info("Starting coach creation process for username: {}", dto.getUsername());
        User user = null;
        
        try {
            // Validate all data before starting any database operations
            validateUserData(dto);
            
            // Check for existing username/email
            if (userService.existsByEmailOrUsername(dto.getUsername(), dto.getEmail())) {
                // Check specifically what exists to give a more precise error message
                if (userService.existsByUsername(dto.getUsername())) {
                    throw new DuplicateEntryException("Ein Benutzer mit diesem Benutzernamen existiert bereits");
                } else {
                    throw new DuplicateEntryException("Ein Benutzer mit dieser E-Mail-Adresse existiert bereits");
                }
            }
            
            // Create user first
            user = new User();
            user.setUsername(dto.getUsername());
            user.setEmail(dto.getEmail());
            user.setPassword(dto.getPassword());
            user.setRole(Role.COACH);
            
            logger.info("Creating user with username: {}, email: {}", dto.getUsername(), dto.getEmail());
            user = userService.create(user);
            logger.info("User created successfully with ID: {}", user.getId());
            
            // Create coach using mapper (which also validates coach-specific fields)
            Coach coach = CoachMapper.fromUserCoachDTO(dto, user);
            
            // Set up bidirectional relationship
            coach.setUser(user);
            user.setCoach(coach);
            
            // Save coach with established bidirectional relationship
            Coach savedCoach = coachRepository.save(coach);
            logger.info("Coach created successfully with ID: {}", savedCoach.getId());
            
            return savedCoach;
            
        } catch (DataIntegrityViolationException e) {
            logger.error("Data integrity violation during coach creation", e);
            String errorMessage = e.getMostSpecificCause() != null ? 
                e.getMostSpecificCause().getMessage() : 
                e.getMessage();
            
            // Clean up orphaned user
            cleanupOrphanedUser(user);
            
            // If we got here despite our earlier checks, it means the database threw a constraint violation
            // This could happen in a race condition where the username/email was created between our check and insert
            if (errorMessage.toLowerCase().contains("username") || errorMessage.toLowerCase().contains("uk_")) {
                throw new DuplicateEntryException("Ein Benutzer mit diesen Daten existiert bereits. Bitte versuchen Sie es mit einem anderen Benutzernamen oder einer anderen E-Mail-Adresse.");
            }
            
            // For any other database constraint violations
            logger.error("Unexpected database constraint violation: {}", errorMessage);
            throw new IllegalArgumentException("Die eingegebenen Daten sind ungültig. Bitte überprüfen Sie alle Felder.");
        } catch (Exception e) {
            logger.error("Error during coach creation: {}", e.getMessage(), e);
            
            // Clean up orphaned user
            cleanupOrphanedUser(user);
            
            if (e instanceof IllegalArgumentException) {
                throw e; // Re-throw validation errors
            }
            
            throw new RuntimeException("Bei der Erstellung des Coaches ist ein unerwarteter Fehler aufgetreten.");
        }
    }

    public List<Coach> getAll() {
        return coachRepository.findAll();
    }

    public List<Student> getStudentsForCoach(Integer coachId) {
        Coach coach = findById(coachId);
        return coach.getStudents();
    }

    public Coach findByUserId(Integer userId) {
        return coachRepository.findByUserId(userId).orElseThrow(() -> 
            new EntityNotFoundException("Coach not found for user ID: " + userId));
    }

}
