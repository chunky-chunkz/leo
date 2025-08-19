package ch.bbcag.backend.admin;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping(AdminController.PATH)
public class AdminController {

    public static final String PATH = "/admins";

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping
    public AdminResponseDTO create(@Valid @RequestBody AdminRequestDTO dto) {
        return AdminMapper.toResponseDTO(adminService.createAdmin(dto));
    }

    @GetMapping
    public List<AdminResponseDTO> getAll() {
        return adminService.getAll().stream()
                .map(AdminMapper::toResponseDTO)
                .collect(Collectors.toList());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        adminService.deleteAdmin(id);
        return ResponseEntity.ok().build();
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(ex.getMessage());
    }


    @PatchMapping("/{id}")
    public AdminResponseDTO update(@PathVariable Integer id, @RequestBody AdminRequestDTO dto) {
        return AdminMapper.toResponseDTO(adminService.updateAdmin(id, dto));
    }
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<String> handleNotFound(EntityNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
    }

}
