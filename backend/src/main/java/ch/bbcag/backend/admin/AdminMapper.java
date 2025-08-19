package ch.bbcag.backend.admin;

import ch.bbcag.backend.user.User;

public class AdminMapper {
    public static Admin fromRequestDTO(AdminRequestDTO dto, User user) {
        Admin admin = new Admin();
        admin.setUser(user);
        return admin;
    }

    public static AdminResponseDTO toResponseDTO(Admin admin) {
        AdminResponseDTO dto = new AdminResponseDTO();
        dto.setId(admin.getId());
        dto.setUsername(admin.getUser().getUsername());
        dto.setEmail(admin.getUser().getEmail());
        return dto;
    }
}
