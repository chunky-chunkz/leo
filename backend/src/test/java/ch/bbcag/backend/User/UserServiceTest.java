package ch.bbcag.backend.User;

import ch.bbcag.backend.coach.CoachService;
import ch.bbcag.backend.user.Role;
import ch.bbcag.backend.user.User;
import ch.bbcag.backend.user.UserController;
import ch.bbcag.backend.user.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(UserController.class)
class UserServiceTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserService userService;

    @MockBean
    private CoachService coachService;

    @MockBean
    private AuthenticationManager authenticationManager;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(roles = "ADMIN")
    void shouldReturnAllUsers() throws Exception {
        User user = new User();
        user.setId(1);
        user.setUsername("user1");
        user.setEmail("user@bbcag.com");
        user.setRole(Role.STUDENT);

        when(userService.findByRole(Role.STUDENT)).thenReturn(List.of(user));
        when(userService.findByRole(Role.COACH)).thenReturn(List.of());

        mockMvc.perform(get("/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.students[0].username").value("user1"))
                .andExpect(jsonPath("$.students[0].email").value("user@bbcag.com"));
    }
}

