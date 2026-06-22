package ru.studyplanner.backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import ru.studyplanner.backend.entity.Department;
import ru.studyplanner.backend.repository.DepartmentRepository;
import ru.studyplanner.backend.repository.EmployeeRepository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<?> deleteDepartment(@PathVariable Long id) {
        if (!departmentRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        long employeeCount = employeeRepository.countByDepartmentId(id);
        if (employeeCount > 0) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Нельзя удалить отдел, в котором есть сотрудники (" + employeeCount + " чел.)");
            return ResponseEntity.badRequest().body(error);
        }

        departmentRepository.deleteById(id);
        Map<String, String> success = new HashMap<>();
        success.put("message", "Отдел успешно удален");
        return ResponseEntity.ok(success);
    }

    @GetMapping
    public List<Map<String, Object>> getAllDepartments() {
        List<Department> departments = departmentRepository.findAll();

        return departments.stream().map(dept -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", dept.getId());
            map.put("name", dept.getName());
            // Если getManagerId() нет, просто не добавляем это поле или ставим null
            // map.put("managerId", dept.getManagerId());
            map.put("employeeCount", employeeRepository.countByDepartmentId(dept.getId()));
            return map;
        }).collect(Collectors.toList());
    }

    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public Department createDepartment(@RequestBody Department department) {
        return departmentRepository.save(department);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<Department> updateDepartment(@PathVariable Long id, @RequestBody Department updatedDept) {
        return departmentRepository.findById(id).map(existing -> {
            existing.setName(updatedDept.getName());
            // existing.setManagerId(updatedDept.getManagerId()); // Раскомментируй, если добавишь это поле в Entity
            return ResponseEntity.ok(departmentRepository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }
}