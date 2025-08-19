package ch.bbcag.backend.Admin;

import ch.bbcag.backend.admin.Admin;
import ch.bbcag.backend.admin.AdminRepository;
import ch.bbcag.backend.admin.AdminRequestDTO;
import ch.bbcag.backend.admin.AdminService;
import ch.bbcag.backend.user.User;
import ch.bbcag.backend.user.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AdminServiceTest {

    private AdminRepository adminRepository;
    private UserRepository userRepository;
    private AdminService adminService;

    @BeforeEach
    void setUp() {
        adminRepository = mock(AdminRepository.class);
        userRepository = mock(UserRepository.class);
        adminService = new AdminService(adminRepository, userRepository);
    }

    @Test
    void shouldCreateAdmin() {
        AdminRequestDTO dto = new AdminRequestDTO();
        dto.setUsername("admin");
        dto.setEmail("admin@bbcag.com");
        dto.setPassword("secret");

        User user = new User();
        user.setId(1);
        when(userRepository.save(any())).thenReturn(user);

        Admin savedAdmin = new Admin();
        savedAdmin.setId(1);
        savedAdmin.setUser(user);
        when(adminRepository.save(any())).thenReturn(savedAdmin);

        Admin result = adminService.createAdmin(dto);

        assertEquals(1, result.getId());
        assertEquals(user, result.getUser());
    }

    @Test
    void shouldReturnAllAdmins() {
        Admin admin = new Admin();
        when(adminRepository.findAll()).thenReturn(List.of(admin));

        List<Admin> result = adminService.getAll();
        assertEquals(1, result.size());
    }

    @Test
    void shouldDeleteAdmin() {
        doNothing().when(adminRepository).deleteById(1);
        adminService.deleteAdmin(1);
        verify(adminRepository, times(1)).deleteById(1);
    }

    @Test
    void shouldUpdateAdmin() {
        Admin admin = new Admin();
        User user = new User();
        admin.setUser(user);
        when(adminRepository.findById(1)).thenReturn(Optional.of(admin));
        when(adminRepository.save(any())).thenReturn(admin);

        AdminRequestDTO dto = new AdminRequestDTO();
        dto.setUsername("newAdmin");
        dto.setEmail("new@bbcag.com");
        dto.setPassword("newpass");

        Admin updated = adminService.updateAdmin(1, dto);

        assertEquals("newAdmin", updated.getUser().getUsername());
        assertEquals("new@bbcag.com", updated.getUser().getEmail());
    }

    @Test
    void shouldThrowWhenAdminNotFound() {
        when(adminRepository.findById(99)).thenReturn(Optional.empty());
        assertThrows(EntityNotFoundException.class, () -> adminService.updateAdmin(99, new AdminRequestDTO()));
    }
}
