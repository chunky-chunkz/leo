package ch.bbcag.backend.user;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer> {    Optional<User> findByEmail(String email);
    boolean existsByUsernameOrEmail(String userName, String email);
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);
    
    // Neue Methode zum Abrufen aller Benutzer einer bestimmten Rolle
    List<User> findByRole(Role role);
}