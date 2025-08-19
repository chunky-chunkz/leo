package ch.bbcag.backend.coach;

import ch.bbcag.backend.student.StudentMapper;
import ch.bbcag.backend.user.User;
import ch.bbcag.backend.user.UserCoachRequestDTO;
import ch.bbcag.backend.user.UserMapper;
import ch.bbcag.backend.user.UserMapper;


public class CoachMapper {

    public static CoachResponseDTO toResponseDTO(Coach coach) {
        CoachResponseDTO dto = new CoachResponseDTO();

        dto.setId(coach.getId());
        dto.setBirthdate(coach.getBirthdate());
        dto.setCity(coach.getCity());
        dto.setTeam(coach.getTeam());
        dto.setSpecialization(coach.getSpecialization());
        dto.setPhone(coach.getPhone());


        dto.setStudents(coach.getStudents().stream()
                .map(StudentMapper::toLightResponseDTO)
                .toList());


        dto.setUser(UserMapper.toLightDTO(coach.getUser()));

        return dto;
    }

    public static Coach fromRequestDTO(CoachRequestDTO dto) {
        Coach coach = new Coach();

        coach.setBirthdate(dto.getBirthdate());
        coach.setCity(dto.getCity());
        coach.setTeam(dto.getTeam());

        return coach;
    }    public static Coach fromUserCoachDTO(UserCoachRequestDTO dto, User user) {
        Coach coach = new Coach();
        coach.setBirthdate(dto.getBirthdate());
        coach.setCity(dto.getCity());
        coach.setTeam(dto.getTeam());
        coach.setSpecialization(dto.getSpecialization());
        coach.setPhone(dto.getPhone());
        coach.setUser(user);
        return coach;
    }


    public static CoachLightResponseDTO toLightResponseDTO(Coach coach) {
        CoachLightResponseDTO dto = new CoachLightResponseDTO();
        dto.setId(coach.getId());
        dto.setCity(coach.getCity());
        dto.setTeam(coach.getTeam());
        return dto;
    }


}