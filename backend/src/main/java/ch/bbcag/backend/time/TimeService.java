package ch.bbcag.backend.time;

import ch.bbcag.backend.student.Student;
import ch.bbcag.backend.student.StudentService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Date;
import java.sql.Time;
import java.util.List;

@Service
public class TimeService {
    private final TimeRepository timeRepository;
    private final StudentService studentService;

    public TimeService(TimeRepository timeRepository, StudentService studentService) {
        this.timeRepository = timeRepository;
        this.studentService = studentService;
    }

    public List<TimeEntry> findAll() {
        return timeRepository.findAll();
    }

    public TimeEntry findById(Integer id) {
        return timeRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Zeit-Eintrag nicht gefunden"));
    }

    public List<TimeEntry> findByStudentId(Integer studentId) {
        return timeRepository.findByStudentId(studentId);
    }

    public List<TimeEntry> findByStudentIdAndDate(Integer studentId, Date date) {
        return timeRepository.findByStudentIdAndDate(studentId, date);
    }

    @Transactional
    public TimeEntry create(TimeEntry timeEntry) {
        // Check if an entry already exists for this date and student
        List<TimeEntry> existingEntries = timeRepository.findByStudentIdAndDate(
            timeEntry.getStudent().getId(),
            timeEntry.getDate()
        );
        
        if (!existingEntries.isEmpty()) {
            throw new IllegalStateException("Es existiert bereits ein Zeiteintrag für dieses Datum");
        }

        validateTimeOrder(timeEntry);
        Student student = studentService.findById(timeEntry.getStudent().getId());
        timeEntry.setStudent(student);
        return timeRepository.save(timeEntry);
    }

    @Transactional
    public TimeEntry update(Integer id, TimeEntry changes) {
        TimeEntry existing = findById(id);
        
        // Verify student exists if it's being changed
        if (changes.getStudent() != null && !changes.getStudent().getId().equals(existing.getStudent().getId())) {
            Student student = studentService.findById(changes.getStudent().getId());
            existing.setStudent(student);
        }

        if (changes.getStartDay() != null) {
            existing.setStartDay(changes.getStartDay());
        }
        if (changes.getStartLunch() != null) {
            existing.setStartLunch(changes.getStartLunch());
        }
        if (changes.getFinishLunch() != null) {
            existing.setFinishLunch(changes.getFinishLunch());
        }
        if (changes.getFinishDay() != null) {
            existing.setFinishDay(changes.getFinishDay());
        }
        if (changes.getComment() != null) {
            existing.setComment(changes.getComment());
        }        if (changes.getDate() != null) {
            existing.setDate(changes.getDate());
        }
        validateTimeOrder(existing);
        
        if (changes.getAbsenceMinutes() != null) {
            existing.setAbsenceMinutes(changes.getAbsenceMinutes());
        }

        // Recalculate total work minutes after any time changes
        int totalMinutes = TimeMapper.calculateWorkMinutes(
            existing.getStartDay(),
            existing.getStartLunch(),
            existing.getFinishLunch(),
            existing.getFinishDay()
        );
        
        // Add absence minutes to total work minutes
        if (existing.getAbsenceMinutes() != null) {
            totalMinutes += existing.getAbsenceMinutes();
        }
        
        existing.setTotalWorkMinutes(totalMinutes);

        return timeRepository.save(existing);
    }

    @Transactional
    public void delete(Integer id) {
        findById(id); // Verify it exists
        timeRepository.deleteById(id);
    }    @Transactional
    public TimeEntry handleAbsence(Integer studentId, Date date, Integer durationMinutes, String absenceType,
                               Time startDay, Time startLunch, Time finishLunch, Time finishDay) {
        Student student = studentService.findById(studentId);
        
        // Try to find existing entry
        List<TimeEntry> existingEntries = timeRepository.findByStudentIdAndDate(studentId, date);
        TimeEntry timeEntry;
        
        if (existingEntries.isEmpty()) {
            // Create new entry with just absence
            timeEntry = new TimeEntry();
            timeEntry.setStudent(student);
            timeEntry.setDate(date);
            timeEntry.setAbsenceMinutes(durationMinutes);
            
            // Check if any non-null times were provided
            boolean hasProvidedTimes = startDay != null || startLunch != null || 
                                      finishLunch != null || finishDay != null;
            
            if (!hasProvidedTimes) {
                // If no times provided, set zero times for full absence days
                Time zeroTime = Time.valueOf("00:00:00");
                timeEntry.setStartDay(zeroTime);
                timeEntry.setStartLunch(zeroTime);
                timeEntry.setFinishLunch(zeroTime);
                timeEntry.setFinishDay(zeroTime);
            } else {
                // Use provided times if any
                timeEntry.setStartDay(startDay != null ? startDay : Time.valueOf("00:00:00"));
                timeEntry.setStartLunch(startLunch != null ? startLunch : Time.valueOf("00:00:00"));
                timeEntry.setFinishLunch(finishLunch != null ? finishLunch : Time.valueOf("00:00:00"));
                timeEntry.setFinishDay(finishDay != null ? finishDay : Time.valueOf("00:00:00"));
            }
        } else {
            // Update existing entry
            timeEntry = existingEntries.get(0);
            // Set the new absence minutes
            timeEntry.setAbsenceMinutes(durationMinutes);
            
            // Update times if provided
            if (startDay != null) timeEntry.setStartDay(startDay);
            if (startLunch != null) timeEntry.setStartLunch(startLunch);
            if (finishLunch != null) timeEntry.setFinishLunch(finishLunch);
            if (finishDay != null) timeEntry.setFinishDay(finishDay);
        }
        
        // Update or append to comment
        String absenceComment = String.format("[%s] %d Min", 
            absenceType, 
            durationMinutes);
        
        // Truncate comment if necessary to fit within the 45 character limit
        if (timeEntry.getComment() == null || timeEntry.getComment().isEmpty()) {
            timeEntry.setComment(absenceComment);
        } else {
            String newComment = timeEntry.getComment() + "; " + absenceComment;
            if (newComment.length() > 45) {
                // If too long, just use the new absence comment to avoid exceeding limit
                timeEntry.setComment(absenceComment);
            } else {
                timeEntry.setComment(newComment);
            }
        }
        
        // Calculate total work minutes (regular work + absence)
        int workMinutes = TimeMapper.calculateWorkMinutes(
            timeEntry.getStartDay(),
            timeEntry.getStartLunch(),
            timeEntry.getFinishLunch(),
            timeEntry.getFinishDay()
        );
          // Calculate total work minutes:
        // If all times are zero or there's an absence, total minutes is a combination
        // of work minutes plus absence minutes
        boolean allTimesAreZero = isZeroTime(timeEntry.getStartDay()) &&
                                  isZeroTime(timeEntry.getStartLunch()) &&
                                  isZeroTime(timeEntry.getFinishLunch()) &&
                                  isZeroTime(timeEntry.getFinishDay());
                                 
        if (allTimesAreZero) {
            // If all times are zero, total minutes is just the absence minutes
            timeEntry.setTotalWorkMinutes(timeEntry.getAbsenceMinutes());
        } else {
            // Otherwise, add work minutes and absence minutes
            timeEntry.setTotalWorkMinutes(workMinutes + timeEntry.getAbsenceMinutes());
        }
        
        return timeRepository.save(timeEntry);
    }

    @Transactional
    public TimeEntry handleAbsence(Integer studentId, Date date, Integer durationMinutes, String absenceType) {
        // Call the overloaded method with null time values to maintain backward compatibility
        return handleAbsence(studentId, date, durationMinutes, absenceType, null, null, null, null);
    }

    private boolean isZeroTime(Time time) {
        return time != null && time.toString().equals("00:00:00");
    }

    private void validateTimeOrder(TimeEntry entry) {
        // Time order validation removed - allowing any time sequence
        // No validation required anymore
    }
}