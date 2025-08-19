package ch.bbcag.backend.User;

import ch.bbcag.backend.coach.CoachService;
import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.user.Role;
import ch.bbcag.backend.user.User;
import ch.bbcag.backend.user.UserController;
import ch.bbcag.backend.user.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(UserController.class)
public class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserService userService;

    @MockBean
    private CoachService coachService;

    @MockBean
    private org.springframework.security.authentication.AuthenticationManager authenticationManager;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(roles = "ADMIN")
    void shouldReturnAllUsers() throws Exception {
        // Mock User + Student
        User user = new User();
        user.setId(1);
        user.setUsername("user1");
        user.setEmail("user@bbcag.com");
        user.setRole(Role.STUDENT);

        Student student = new Student();
        student.setId(100);
        student.setFirstName("Max");
        student.setLastName("Muster");
        student.setUser(user);
        user.setStudent(student);

        when(userService.findByRole(Role.STUDENT)).thenReturn(List.of(user));
        when(userService.findByRole(Role.COACH)).thenReturn(List.of());

        mockMvc.perform(get("/users")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.students[0].username", is("user1")))
                .andExpect(jsonPath("$.students[0].email", is("user@bbcag.com")))
                .andExpect(jsonPath("$.students[0].studentResponseDTO.firstName", is("Max")))
                .andExpect(jsonPath("$.students[0].studentResponseDTO.lastName", is("Muster")));
    }
}