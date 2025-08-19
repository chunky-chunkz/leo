package ch.bbcag.backend.user;

import ch.bbcag.backend.coach.CoachResponseDTO;
import ch.bbcag.backend.student.StudentResponseDTO;

public class UserMapper {

    public static UserResponseDTO toDTO(User user) {
        UserResponseDTO dto = new UserResponseDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole().name());
        
        // Include student information if user is a student
        if (user.getRole() == Role.STUDENT && user.getStudent() != null) {
            StudentResponseDTO studentDTO = new StudentResponseDTO();
            studentDTO.setId(user.getStudent().getId());
            studentDTO.setFirstName(user.getStudent().getFirstName());
            studentDTO.setLastName(user.getStudent().getLastName());
            studentDTO.setSchoolClass(user.getStudent().getSchoolClass());
            studentDTO.setBirthdate(user.getStudent().getBirthdate());
            studentDTO.setCompany(user.getStudent().getCompany());
            studentDTO.setCity(user.getStudent().getCity());
            studentDTO.setPostnumber(user.getStudent().getPostnumber());
            studentDTO.setBms(user.getStudent().isBms());
            
            dto.setStudentResponseDTO(studentDTO);
        }
        
        // Include coach information if user is a coach
        if (user.getRole() == Role.COACH && user.getCoach() != null) {
            CoachResponseDTO coachDTO = new CoachResponseDTO();
            coachDTO.setId(user.getCoach().getId());
            coachDTO.setSpecialization(user.getCoach().getSpecialization());
            coachDTO.setPhone(user.getCoach().getPhone());
            coachDTO.setTeam(user.getCoach().getTeam());
            
            dto.setCoachResponseDTO(coachDTO);
        }

        return dto;
    }

    public static UserLightResponseDTO toLightDTO(User user) {
        if (user == null) {
            return null;
        }

        UserLightResponseDTO dto = new UserLightResponseDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());

        return dto;
    }

    public static User fromDTO(UserRequestDTO dto) {
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setPassword(dto.getPassword());
        user.setEmail(dto.getEmail());
        user.setRole(Role.STUDENT);
        return user;
    }

    public static TokenResponseDTO toDTO(User user, String token) {
        TokenResponseDTO dto = new TokenResponseDTO();
        dto.setUser(toDTO(user));
        dto.setToken(token);
        return dto;
    }
}