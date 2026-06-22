package ru.studyplanner.backend.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class OllamaService {

    private static final String OLLAMA_URL = "http://localhost:11434/api/generate";
    private static final String MODEL = "qwen2.5:1.5b";

    public Double estimateTaskHours(String taskDescription) {
        try {
            String prompt = """
                Ты эксперт по оценке сроков разработки ПО. 
                Оцени, сколько часов займет выполнение следующей задачи. 
                Ответь ТОЛЬКО числом (например: 4.5). Не пиши никаких объяснений.
                
                Задача: %s
                """.formatted(taskDescription);

            ObjectMapper mapper = new ObjectMapper();
            Map<String, Object> requestBody = Map.of(
                    "model", MODEL,
                    "prompt", prompt,
                    "stream", false
            );
            String jsonBody = mapper.writeValueAsString(requestBody);

            // 3. Отправляем запрос
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(OLLAMA_URL))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(300))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            // 4. Парсим ответ через Jackson
            JsonNode root = mapper.readTree(response.body());
            String answerText = root.get("response").asText().trim();

            System.out.println("Ответ от ИИ: [" + answerText + "]");

            String cleanNumber = answerText.replaceAll("[^0-9.]", "");

            if (cleanNumber.isEmpty()) {
                System.err.println("ИИ не вернул число!");
                return null;
            }

            return Double.parseDouble(cleanNumber);

        } catch (Exception e) {
            System.err.println("Ошибка обращения к Ollama: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }
}