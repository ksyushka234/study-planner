package ru.studyplanner.backend.service;

import ru.studyplanner.backend.dto.TaskStatsDto;
import ru.studyplanner.backend.entity.Task;
import ru.studyplanner.backend.dto.TaskCreateRequest;
import java.util.List;

public interface TaskService {
    List<Task> getTasksByEmployee(Long userId); // Задачи сотрудника
    List<Task> getAllTasks(); // Все задачи (для админа/руководителя)
    Task createTask(TaskCreateRequest request);
    Task updateTaskStatus(Long taskId, String status, Long userId);
    Task updateProgress(Long id, Integer progressPercent);
    Task updateTask(Long id, Task taskDetails);
    TaskStatsDto getStats();
    Task getTaskById(Long id);
    Task saveTask(Task task);
    void deleteTask(Long id);
}