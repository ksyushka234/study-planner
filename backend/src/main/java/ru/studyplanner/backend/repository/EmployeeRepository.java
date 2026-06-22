package ru.studyplanner.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.studyplanner.backend.entity.Employee;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    // Поиск сотрудника по ID пользователя
    Optional<Employee> findByUserId(Long userId);

    // 👇 ДОБАВЬ ЭТУ СТРОКУ ДЛЯ ПОДСЧЕТА СОТРУДНИКОВ В ОТДЕЛЕ
    long countByDepartmentId(Long departmentId);
}