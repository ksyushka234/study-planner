package ru.studyplanner.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
public class AiService {

    private final WebClient webClient;

    public AiService(
            WebClient.Builder webClientBuilder,
            @Value("${app.ai.url:http://localhost:11434}") String aiUrl
    ) {
        this.webClient = webClientBuilder.baseUrl(aiUrl).build();
    }

    public String analyzePriority(String taskDescription) {
        if (taskDescription == null || taskDescription.isBlank()) {
            return "MEDIUM";
        }

        String prompt = "You are a strict priority classifier for a task management system. " +
                "Analyze the following task description and determine its priority level. " +
                "Rules: " +
                "- If the task mentions 'urgent', 'critical', 'bug', 'asap', 'deadline today/tomorrow' -> HIGH. " +
                "- If the task is routine or has no urgency markers -> MEDIUM. " +
                "- If the task is minor, cosmetic, or explicitly marked as low priority -> LOW. " +
                "Return ONLY one word: HIGH, MEDIUM, or LOW. Do not write any explanations, punctuation, or extra text. " +
                "Task description: " + taskDescription;

        Map<String, Object> request = Map.of(
                "model", "qwen2.5:1.5b",
                "prompt", prompt,
                "stream", false,
                "temperature", 0.1 // Низкая температура для более детерминированных ответов
        );

        try {
            String response = webClient.post()
                    .uri("/api/generate")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .map(res -> (String) res.get("response"))
                    .block();

            if (response != null && !response.isBlank()) {
                String cleaned = response.trim().toUpperCase();

                // Строгая проверка на наличие ключевых слов
                if (cleaned.contains("HIGH")) return "HIGH";
                if (cleaned.contains("LOW")) return "LOW";
                // Если ответ не распознан, но есть текст, считаем MEDIUM
                return "MEDIUM";
            }
        } catch (Exception e) {
            System.err.println("Ошибка ИИ-анализа приоритета: " + e.getMessage());
            // При ошибке всегда возвращаем безопасный дефолт
            return "MEDIUM";
        }

        return "MEDIUM";
    }
    /**
     * Оценивает время выполнения задачи в часах на основе описания
     */
    public Double estimateTaskHours(String taskDescription) {
        if (taskDescription == null || taskDescription.isBlank()) {
            return 0.0;
        }

        // Промпт специально для оценки времени (возвращает только число)
        String prompt = "Estimate the time required to complete the following task in hours. " +
                "Return ONLY a number (e.g., 2.5, 8, 0.5). Do not write any text, units, or explanations. " +
                "Task description: " + taskDescription;

        Map<String, Object> request = Map.of(
                "model", "qwen2.5:1.5b",
                "prompt", prompt,
                "stream", false,
                "temperature", 0.1
        );

        try {
            String response = webClient.post()
                    .uri("/api/generate")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .map(res -> (String) res.get("response"))
                    .block();

            if (response != null && !response.isBlank()) {
                // Очищаем ответ от лишних символов и пробуем преобразовать в число
                String cleaned = response.trim().replaceAll("[^0-9.]", "");
                if (!cleaned.isEmpty()) {
                    return Double.parseDouble(cleaned);
                }
            }
        } catch (Exception e) {
            System.err.println("Ошибка ИИ-оценки времени: " + e.getMessage());
            return 0.0; // Безопасный дефолт при ошибке
        }

        return 0.0;
    }
}