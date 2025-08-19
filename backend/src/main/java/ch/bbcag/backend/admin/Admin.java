package ch.bbcag.backend.admin;

import ch.bbcag.backend.user.User;
import jakarta.persistence.*;

@Entity
public class Admin {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    public Admin() {}
    public Admin(Integer id) {
        this.id = id;
    }

    // Getter/Setter nur für id
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    // Getter/Setter für user
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Admin)) return false;
        return id != null && id.equals(((Admin) o).id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
