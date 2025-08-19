package ch.bbcag.backend.student;

import java.time.LocalDate;
import java.util.Objects;

public class StudentRequestDTO {
    private String firstName;
    private String lastName;
    private String company;
    private String postnumber;
    private LocalDate birthdate;
    private String city;
    private String SchoolClass;
    private boolean bms;
    private Integer coachId;


    public LocalDate getBirthdate() {
        return birthdate;
    }

    public void setBirthdate(LocalDate birthdate) {
        this.birthdate = birthdate;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getSchoolClass() {
        return SchoolClass;
    }

    public void setSchoolClass(String schoolClass) {
        SchoolClass = schoolClass;
    }

    public boolean isBms() {
        return bms;
    }

    public void setBms(boolean bms) {
        this.bms = bms;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getCompany() {
        return company;
    }

    public void setCompany(String company) {
        this.company = company;
    }

    public String getPostnumber() {
        return postnumber;
    }

    public void setPostnumber(String postnumber) {
        this.postnumber = postnumber;
    }

    public Integer getCoachId() {
        return coachId;
    }

    public void setCoachId(Integer coachId) {
        this.coachId = coachId;
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        StudentRequestDTO that = (StudentRequestDTO) o;
        return bms == that.bms && Objects.equals(firstName, that.firstName) && Objects.equals(lastName, that.lastName) && Objects.equals(company, that.company) && Objects.equals(postnumber, that.postnumber) && Objects.equals(birthdate, that.birthdate) && Objects.equals(city, that.city) && Objects.equals(SchoolClass, that.SchoolClass) && Objects.equals(coachId, that.coachId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(firstName, lastName, company, postnumber, birthdate, city, SchoolClass, bms, coachId);
    }
}
