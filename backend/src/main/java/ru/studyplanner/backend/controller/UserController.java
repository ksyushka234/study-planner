package ru.studyplanner.backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import ru.studyplanner.backend.entity.Employee;
import ru.studyplanner.backend.entity.User;
import ru.studyplanner.backend.repository.EmployeeRepository;
import ru.studyplanner.backend.repository.UserRepository;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping("/employees")
    public ResponseEntity<List<Employee>> getAllEmployees() {
        List<Employee> employees = employeeRepository.findAll();
        return ResponseEntity.ok(employees);
    }

    @PutMapping("/profile")
    public ResponseEntity<Void> updateProfile(@RequestBody Map<String, String> updates) {
        Long userId = Long.parseLong(updates.get("userId"));
        String newFullName = updates.get("newFullName");
        String newPassword = updates.get("newPassword");

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден с ID: " + userId));

        boolean isUpdated = false;

        if (newFullName != null && !newFullName.isEmpty()) {
            user.setFullName(newFullName);
            isUpdated = true;
        }

        if (newPassword != null && !newPassword.isEmpty()) {
            user.setPasswordHash(passwordEncoder.encode(newPassword));
            isUpdated = true;
        }

        if (isUpdated) {
            userRepository.save(user);
        }

        return ResponseEntity.ok().build();
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @AuthenticationPrincipal User currentUser,
            @RequestBody Map<String, String> request) {

        String oldPassword = request.get("oldPassword");
        String newPassword = request.get("newPassword");

        if (oldPassword == null || newPassword == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Укажите старый и новый пароль"));
        }

        if (!passwordEncoder.matches(oldPassword, currentUser.getPasswordHash())) {
            return ResponseEntity.status(403).body(Map.of("message", "Неверный старый пароль"));
        }

        currentUser.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(currentUser);

        return ResponseEntity.ok(Map.of("message", "Пароль успешно изменен"));
    }
}