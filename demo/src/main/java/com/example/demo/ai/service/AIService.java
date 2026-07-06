package com.example.demo.ai.service;

import com.example.demo.ai.dto.PriorityRequest;
import com.example.demo.ai.dto.PriorityResponse;
import com.example.demo.ai.dto.ProjectDashboardResponse;
import com.example.demo.ai.dto.ProjectSummaryResponse;
import com.example.demo.repository.TaskRepository;
import com.example.demo.entity.Task;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import javax.net.ssl.*;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.security.cert.X509Certificate;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AIService {

    @Value("${ai.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate;
    private final TaskRepository taskRepository;

    @Autowired
    public AIService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
        this.restTemplate = createRestTemplateBypassingSSL();
    }

    private RestTemplate createRestTemplateBypassingSSL() {
        try {
            TrustManager[] trustAllCerts = new TrustManager[]{
                    new X509TrustManager() {
                        public X509Certificate[] getAcceptedIssuers() { return null; }
                        public void checkClientTrusted(X509Certificate[] certs, String authType) {}
                        public void checkServerTrusted(X509Certificate[] certs, String authType) {}
                    }
            };

            SSLContext sc = SSLContext.getInstance("SSL");
            sc.init(null, trustAllCerts, new java.security.SecureRandom());
            HttpsURLConnection.setDefaultSSLSocketFactory(sc.getSocketFactory());

            HostnameVerifier allHostsValid = (hostname, session) -> true;
            HttpsURLConnection.setDefaultHostnameVerifier(allHostsValid);

            SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory() {
                @Override
                protected void prepareConnection(HttpURLConnection connection, String httpMethod) throws IOException {
                    if (connection instanceof HttpsURLConnection) {
                        ((HttpsURLConnection) connection).setSSLSocketFactory(sc.getSocketFactory());
                        ((HttpsURLConnection) connection).setHostnameVerifier(allHostsValid);
                    }
                    super.prepareConnection(connection, httpMethod);
                }
            };

            return new RestTemplate(requestFactory);
        } catch (Exception e) {
            return new RestTemplate();
        }
    }

    private String callRealAI(String prompt) {
        String url = "https://api.openai.com/v1/chat/completions";

        // בדיקה ראשונית למפתח
        System.out.println("DEBUG: API Key used: " + apiKey);
        if (apiKey == null || apiKey.equals("free-mock-key") || apiKey.isEmpty()) {
            return "שגיאה: מפתח ה-API אינו תקין או חסר.";
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        // הקפידו על הרווח אחרי המילה Bearer
        headers.set("Authorization", "Bearer " + apiKey);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-4o-mini");
        requestBody.put("temperature", 0.2);

        List<Map<String, String>> messages = new ArrayList<>();
        Map<String, String> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", prompt);
        messages.add(message);

        requestBody.put("messages", messages);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            Map<String, Object> response = restTemplate.postForObject(url, entity, Map.class);
            if (response != null && response.containsKey("choices")) {
                List<?> choices = (List<?>) response.get("choices");
                if (!choices.isEmpty()) {
                    Map<?, ?> firstChoice = (Map<?, ?>) choices.get(0);
                    Map<?, ?> msg = (Map<?, ?>) firstChoice.get("message");
                    return (String) msg.get("content");
                }
            }
        } catch (Exception e) {
            // כאן תראו ב-Console את השגיאה המלאה אם הקריאה נכשלה
            System.out.println("AI Connection Error Details: " + e.getMessage());
            return "שגיאה בתקשורת עם ה-AI";
        }
        return "מערכת ה-AI לא החזירה תשובה.";
    }
    public PriorityResponse suggestPriority(PriorityRequest request) {

        String dueDate = (request.getDueDate() == null || request.getDueDate().isEmpty())
                ? "2099-12-31"
                : request.getDueDate();

        String title = request.getTitle() == null
                ? ""
                : request.getTitle();

        String description = request.getDescription() == null
                ? ""
                : request.getDescription();

        // DEBUG PRINTS
        System.out.println("========== TASK DEBUG ==========");
        System.out.println("TITLE: " + title);
        System.out.println("DESCRIPTION: " + description);
        System.out.println("DUE DATE: " + dueDate);
        System.out.println("================================");

        String prompt = """
            You are a task priority classifier.

            Return ONLY one word:
            HIGH
            MEDIUM
            LOW

            Priority rules:
            - HIGH = urgent bugs, crashes, blocked systems, security problems, deadlines today or tomorrow.
            - MEDIUM = important features, backend work, API tasks, UI improvements, tasks due this week.
            - LOW = documentation, cleanup tasks, optional improvements.

            Analyze the following task:

            Title: %s
            Description: %s
            Due Date: %s

            Return ONLY:
            HIGH
            MEDIUM
            or
            LOW
            """.formatted(
                title,
                description,
                dueDate
        );

        System.out.println("========== PROMPT SENT TO AI ==========");
        System.out.println(prompt);
        System.out.println("=======================================");

        String aiResponse = callRealAI(prompt);

        System.out.println("RAW AI RESPONSE -> [" + aiResponse + "]");

        if (aiResponse == null || aiResponse.isBlank()) {
            aiResponse = "LOW";
        }

        String cleanResponse = aiResponse.trim().toUpperCase();

        System.out.println("CLEAN AI RESPONSE -> [" + cleanResponse + "]");

        String finalPriority;

        switch (cleanResponse) {
            case "HIGH":
                finalPriority = "HIGH";
                break;

            case "MEDIUM":
                finalPriority = "MEDIUM";
                break;

            case "LOW":
                finalPriority = "LOW";
                break;

            default:
                finalPriority = "MEDIUM";
                break;
        }

        System.out.println("FINAL PRIORITY -> " + finalPriority);

        PriorityResponse response = new PriorityResponse();
        response.setPriority(finalPriority);

        return response;
    }

    public Task optimizeTask(Task task) {
        String prompt = "You are an expert project manager. Analyze this task title: '" + task.getTitle() +
                "' and its current description: '" + task.getDescription() +
                "'. Provide an improved, professional technical description in Hebrew for this task. Return ONLY the new description text.";

        String improvedDescription = callRealAI(prompt).trim();
        task.setDescription(improvedDescription);

        return task;
    }

    public ProjectSummaryResponse summarizeProject(Long projectId) {
        List<Task> projectTasks = taskRepository.findByProjectId(projectId);

        int total = projectTasks.size();
        int high = (int) projectTasks.stream().filter(t -> t.getPriority() != null && "HIGH".equalsIgnoreCase(t.getPriority().name())).count();
        int medium = (int) projectTasks.stream().filter(t -> t.getPriority() != null && "MEDIUM".equalsIgnoreCase(t.getPriority().name())).count();
        int low = (int) projectTasks.stream().filter(t -> t.getPriority() != null && "LOW".equalsIgnoreCase(t.getPriority().name())).count();
        String taskTitles = projectTasks.stream().map(Task::getTitle).collect(Collectors.joining(", "));
        String prompt = "אתה מנהל מוצר מקצועי. תן סיכום מנהלים בעברית (עד 3 שורות) עבור פרויקט תוכנה שמכיל את המשימות הבאות: " + taskTitles;
        String aiResponse = callRealAI(prompt);

        ProjectSummaryResponse response = new ProjectSummaryResponse();
        response.setSummary(aiResponse);
        response.setTotalTasks(total);
        response.setHighPriority(high);
        response.setMediumPriority(medium);
        response.setLowPriority(low);

        List<String> risks = new ArrayList<>();
        if (high > 3) {
            risks.add("סיכון גבוה: ריבוי משימות קריטיות (HIGH) עלול ליצור עומס על המפתחים.");
        } else {
            risks.add("ניתוח סיכונים אוטומטי: חלוקת העומסים נראית מאוזנת בשלב זה.");
        }
        response.setRisks(risks);

        return response;
    }

    public ProjectDashboardResponse getDashboard(Long projectId) {
        List<Task> projectTasks = taskRepository.findByProjectId(projectId);

        int total = projectTasks.size();
        int completed = (int) projectTasks.stream().filter(t -> t.getStatus() != null && ("COMPLETED".equalsIgnoreCase(t.getStatus().name()) || "DONE".equalsIgnoreCase(t.getStatus().name()))).count();
        int inProgress = (int) projectTasks.stream().filter(t -> t.getStatus() != null && "IN_PROGRESS".equalsIgnoreCase(t.getStatus().name())).count();
        int todo = total - completed - inProgress;
        double rate = total > 0 ? ((double) completed / total) * 100 : 0.0;

        String prompt = "תן ניתוח ביצועים קצר, מקצועי וחד בעברית (שורה אחת בלבד) לפרויקט תוכנה שבו הושלמו " + completed + " משימות מתוך " + total;
        String aiResponse = callRealAI(prompt);

        ProjectDashboardResponse response = new ProjectDashboardResponse();
        response.setTotalTasks(total);
        response.setCompletedTasks(completed);
        response.setInProgressTasks(inProgress);
        response.setTodoTasks(todo < 0 ? 0 : todo);
        response.setCompletionRate(rate);
        response.setMetrics(aiResponse);

        return response;
    }
}