package ch.bbcag.backend.coach;

import java.util.Objects;

public class CoachLightResponseDTO {
    private Integer id;
    private String city;
    private String team;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getTeam() {
        return team;
    }

    public void setTeam(String team) {
        this.team = team;
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        CoachLightResponseDTO that = (CoachLightResponseDTO) o;
        return Objects.equals(id, that.id) && Objects.equals(city, that.city) && Objects.equals(team, that.team);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, city, team);
    }

    @Override
    public String toString() {
        return "CoachLightResponseDTO{" +
                "id=" + id +
                ", city='" + city + '\'' +
                ", team='" + team + '\'' +
                '}';
    }
}
