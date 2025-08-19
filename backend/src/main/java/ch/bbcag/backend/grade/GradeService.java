package ch.bbcag.backend.grade;

import ch.bbcag.backend.student.StudentRepository;
import ch.bbcag.backend.user.UserStudentRequestDTO;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GradeService {
    private final GradeRepository gradeRepository;

    public GradeService(GradeRepository gradeRepository) {
        this.gradeRepository = gradeRepository;
    }

    public List<Grade> findAll() {
        return gradeRepository.findAll();
    }

    public Grade findById(Integer id) {
        return gradeRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    }

    public Grade insert(Grade grade) {
        return gradeRepository.save(grade);
    }

    public Grade update(Grade changingGrade, Integer id) {
        Grade existingGrade = this.findById(id);
        mergeGrades(existingGrade, changingGrade);
        return gradeRepository.save(existingGrade);
    }

    public void mergeGrades(Grade existing, Grade changes) {
        if(changes.getDate() != null) {
            existing.setDate(changes.getDate());
        }

        if(changes.getStudent() != null) {
            existing.setStudent(changes.getStudent());
        }

        if(changes.getComment() != null) {
            existing.setComment(changes.getComment());
        }

        if(changes.getScore() != null) {
            existing.setScore(changes.getScore());
        }

        if(changes.getType() != null) {
            existing.setType(changes.getType());
        }

        if(changes.getWeight() != null) {
            existing.setWeight(changes.getWeight());
        }
    }

    public void deleteById(Integer id) {
        findById(id);
        gradeRepository.deleteById(id);
    }

    public Grade updateGrade(Integer id) {
        Grade grade = gradeRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Grade not found with id: " + id));

        grade.setDate(grade.getDate());
        grade.setStudent(grade.getStudent());
        grade.setComment(grade.getComment());
        grade.setScore(grade.getScore());
        grade.setType(grade.getType());
        grade.setWeight(grade.getWeight());

        return gradeRepository.save(grade);
    }

    public Grade createGrade(GradeRequestDTO dto) {
        Grade grade = new Grade();

        grade.setDate(dto.getDate());
        grade.setComment(dto.getComment());
        grade.setScore(dto.getScore());
        grade.setType(dto.getType());
        grade.setWeight(dto.getWeight());

        return gradeRepository.save(grade);
    }

    public List<Grade> findByStudentId(Integer studentId) {
        return gradeRepository.findByStudentId(studentId);
    }


}
