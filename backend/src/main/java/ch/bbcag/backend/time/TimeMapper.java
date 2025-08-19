package ch.bbcag.backend.time;

import ch.bbcag.backend.student.Student;
import java.sql.Time;
import java.time.LocalTime;

public class TimeMapper {

    public static TimeResponseDTO toResponseDTO(TimeEntry timeEntry) {
        TimeResponseDTO dto = new TimeResponseDTO();
        dto.setId(timeEntry.getId());
        dto.setStartDay(timeEntry.getStartDay());
        dto.setStartLunch(timeEntry.getStartLunch());
        dto.setFinishLunch(timeEntry.getFinishLunch());
        dto.setFinishDay(timeEntry.getFinishDay());
        dto.setComment(timeEntry.getComment());
        dto.setDate(timeEntry.getDate());        dto.setStudentId(timeEntry.getStudent().getId());
        dto.setStudentName(timeEntry.getStudent().getFirstName() + " " + timeEntry.getStudent().getLastName());
        dto.setTotalWorkMinutes(timeEntry.getTotalWorkMinutes());
        dto.setAbsenceMinutes(timeEntry.getAbsenceMinutes());
        return dto;
    }

    public static TimeEntry fromRequestDTO(TimeRequestDTO dto, Student student) {
        TimeEntry timeEntry = new TimeEntry();
        timeEntry.setStartDay(dto.getStartDay());
        timeEntry.setStartLunch(dto.getStartLunch());
        timeEntry.setFinishLunch(dto.getFinishLunch());
        timeEntry.setFinishDay(dto.getFinishDay());
        timeEntry.setComment(dto.getComment());
        timeEntry.setDate(dto.getDate());
        timeEntry.setStudent(student);
          // Calculate total work minutes
        int totalMinutes = calculateWorkMinutes(
            dto.getStartDay(),
            dto.getStartLunch(),
            dto.getFinishLunch(),
            dto.getFinishDay()
        );
        
        timeEntry.setAbsenceMinutes(dto.getAbsenceMinutes());
        
        // Total minutes is regular work minutes plus absence minutes
        if (timeEntry.getAbsenceMinutes() != null) {
            totalMinutes += timeEntry.getAbsenceMinutes();
        }
        
        timeEntry.setTotalWorkMinutes(totalMinutes);
        
        return timeEntry;
    }

    public static int calculateWorkMinutes(Time startDay, Time startLunch, Time finishLunch, Time finishDay) {
        // Convert times to minutes since midnight
        int startDayMinutes = timeToMinutes(startDay);
        int startLunchMinutes = timeToMinutes(startLunch);
        int finishLunchMinutes = timeToMinutes(finishLunch);
        int finishDayMinutes = timeToMinutes(finishDay);

        // Calculate morning work time and afternoon work time
        int morningMinutes = startLunchMinutes - startDayMinutes;
        int afternoonMinutes = finishDayMinutes - finishLunchMinutes;

        return morningMinutes + afternoonMinutes;
    }

    private static int timeToMinutes(Time time) {
        // Convert SQL Time to LocalTime and then get hours and minutes
        LocalTime localTime = time.toLocalTime();
        return localTime.getHour() * 60 + localTime.getMinute();
    }
}