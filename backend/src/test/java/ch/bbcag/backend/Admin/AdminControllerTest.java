package ch.bbcag.backend.Admin;

import ch.bbcag.backend.admin.Admin;
import ch.bbcag.backend.admin.AdminController;
import ch.bbcag.backend.admin.AdminService;
import ch.bbcag.backend.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AdminControllerTest {

    private MockMvc mockMvc;
    private AdminService adminService;

    @BeforeEach
    void setUp() {
        adminService = mock(AdminService.class);
        AdminController controller = new AdminController(adminService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    @Test
    void shouldReturnAllAdmins() throws Exception {
        User user = new User();
        user.setUsername("admin1");
        user.setEmail("admin@bbcag.com");
        user.setPassword("1234");

        Admin admin = new Admin();
        admin.setId(1);
        admin.setUser(user);

        when(adminService.getAll()).thenReturn(List.of(admin));

        mockMvc.perform(get("/admins"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].username", is("admin1")))
                .andExpect(jsonPath("$[0].email", is("admin@bbcag.com")));
    }

    @Test
    void shouldDeleteAdmin() throws Exception {
        doNothing().when(adminService).deleteAdmin(1);

        mockMvc.perform(delete("/admins/1"))
                .andExpect(status().isOk());
    }

    @Test
    void shouldCreateAdmin() throws Exception {
        User user = new User();
        user.setUsername("admin1");
        user.setEmail("admin@bbcag.com");
        user.setPassword("1234");

        Admin admin = new Admin();
        admin.setUser(user);

        when(adminService.createAdmin(any())).thenReturn(admin);

        mockMvc.perform(post("/admins")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "admin1",
                                  "email": "admin@bbcag.com",
                                  "password": "1234"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username", is("admin1")))
                .andExpect(jsonPath("$.email", is("admin@bbcag.com")));
    }

    @Test
    void shouldUpdateAdmin() throws Exception {
        User user = new User();
        user.setUsername("updated");
        user.setEmail("updated@bbcag.com");
        user.setPassword("pass");

        Admin admin = new Admin();
        admin.setUser(user);

        when(adminService.updateAdmin(eq(1), any())).thenReturn(admin);

        mockMvc.perform(patch("/admins/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "updated",
                                  "email": "updated@bbcag.com",
                                  "password": "pass"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username", is("updated")))
                .andExpect(jsonPath("$.email", is("updated@bbcag.com")));
    }
}
