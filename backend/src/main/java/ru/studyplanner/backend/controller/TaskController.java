package ru.studyplanner.backend.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import ru.studyplanner.backend.dto.TaskCreateRequest;
import ru.studyplanner.backend.dto.TaskStatsDto;
import ru.studyplanner.backend.entity.Task;
import ru.studyplanner.backend.service.AiService;
import ru.studyplanner.backend.service.TaskService;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;
    private final AiService aiService;

    @PostMapping("/analyze")
    public ResponseEntity<Map<String, String>> analyzeTask(@RequestBody Map<String, String> request) {
        String description = request.get("description");

        if (description == null || description.isBlank()) {
            return ResponseEntity.ok(Map.of("priority", "MEDIUM"));
        }

        String priority = aiService.analyzePriority(description);

        Map<String, String> result = new HashMap<>();
        result.put("priority", priority != null ? priority : "MEDIUM");
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Task> createTask(@RequestBody TaskCreateRequest request) {
        Task createdTask = taskService.createTask(request);
        return ResponseEntity.ok(createdTask);
    }

    @GetMapping
    public List<Task> getAllTasks() {
        return taskService.getAllTasks();
    }

    @GetMapping("/my-tasks")
    public List<Task> getMyTasks(@RequestParam Long userId) {
        return taskService.getTasksByEmployee(userId);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable Long id, @RequestBody Task taskDetails) {
        Task updatedTask = taskService.updateTask(id, taskDetails);
        return ResponseEntity.ok(updatedTask);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Task> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam Long userId) {
        Task updatedTask = taskService.updateTaskStatus(id, status, userId);
        return ResponseEntity.ok(updatedTask);
    }

    @PutMapping("/{id}/progress")
    public ResponseEntity<Task> updateProgress(@PathVariable Long id, @RequestBody Map<String, Integer> request) {
        Integer percent = request.get("progressPercent");

        if (percent == null || percent < 0 || percent > 100) {
            return ResponseEntity.badRequest().build();
        }

        Task updatedTask = taskService.updateProgress(id, percent);
        return ResponseEntity.ok(updatedTask);
    }

    @PostMapping("/{id}/estimate")
    public ResponseEntity<Task> estimateTask(@PathVariable Long id) {
        Task task = taskService.getTaskById(id);

        if (task == null) {
            return ResponseEntity.notFound().build();
        }

        if (task.getDescription() == null || task.getDescription().isEmpty()) {
            return ResponseEntity.ok(task);
        }

        Double estimatedHours = aiService.estimateTaskHours(task.getDescription());

        if (estimatedHours != null) {
            task.setAiEstimatedHours(estimatedHours);
            taskService.saveTask(task);
        }

        return ResponseEntity.ok(task);
    }

    // Получить статистику по задачам
    @GetMapping("/stats")
    public ResponseEntity<TaskStatsDto> getStats() {
        return ResponseEntity.ok(taskService.getStats());
    }

    // Удаление задачи
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }
}