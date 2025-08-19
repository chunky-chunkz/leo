package ch.bbcag.backend.time;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.util.List;

@Repository
public interface TimeRepository extends JpaRepository<TimeEntry, Integer> {
    List<TimeEntry> findByStudentId(Integer studentId);
    List<TimeEntry> findByStudentIdAndDate(Integer studentId, Date date);
}