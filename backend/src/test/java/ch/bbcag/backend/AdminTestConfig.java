package ch.bbcag.backend;

import ch.bbcag.backend.admin.AdminService;
import org.mockito.Mockito;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;

@TestConfiguration
public class AdminTestConfig {

    @Bean
    public AdminService adminService() {
        return Mockito.mock(AdminService.class);
    }
}
