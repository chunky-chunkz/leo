package ch.bbcag.backend.Coach;


import ch.bbcag.backend.coach.Coach;
import ch.bbcag.backend.coach.CoachController;
import ch.bbcag.backend.coach.CoachService;
import ch.bbcag.backend.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import java.time.LocalDate;
import static org.hamcrest.Matchers.is;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class CoachControllerTest {

    private MockMvc mockMvc;
    private CoachService coachService;

    @BeforeEach
    void setUp() {
        coachService = mock(CoachService.class);
        CoachController controller = new CoachController(coachService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    @Test
    void shouldReturnCoachById() throws Exception {
        Coach coach = new Coach();
        coach.setId(1);
        coach.setCity("Zurich");
        coach.setTeam("Team A");
        coach.setBirthdate(LocalDate.of(1990, 1, 1));
        coach.setSpecialization("Math");
        coach.setPhone("123456");

        User user = new User();
        user.setUsername("coach1");
        user.setEmail("coach@bbcag.com");
        coach.setUser(user);

        when(coachService.findById(1)).thenReturn(coach);

        mockMvc.perform(get("/coaches/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.city", is("Zurich")))
                .andExpect(jsonPath("$.team", is("Team A")));
    }

    @Test
    void shouldDeleteCoach() throws Exception {
        doNothing().when(coachService).deleteCoach(1);

        mockMvc.perform(delete("/coaches/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    void shouldUpdateCoach() throws Exception {
        Coach updatedCoach = new Coach();
        updatedCoach.setId(1);
        updatedCoach.setCity("New City");

        when(coachService.update(Mockito.any(), eq(1))).thenReturn(updatedCoach);

        mockMvc.perform(put("/coaches/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                          "birthdate": "1990-01-01",
                          "city": "New City",
                          "team": "Team A",
                          "specialization": "Math",
                          "phone": "123456"
                        }
                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.city", is("New City")));
    }
}