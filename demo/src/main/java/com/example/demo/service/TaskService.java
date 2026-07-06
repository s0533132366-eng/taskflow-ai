package com.example.demo.service;

import com.example.demo.ai.dto.PriorityRequest;
import com.example.demo.ai.service.AIService;
import com.example.demo.dto.TaskRequestDTO;
import com.example.demo.entity.*;
import com.example.demo.enums.*;
import com.example.demo.repository.*;
import org.springframework.stereotype.Service;
import java.util.List;
import com.example.demo.entity.*;
import com.example.demo.enums.*;
import com.example.demo.repository.*;

@Service
public class TaskService {

    private final AIService aiService;
    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, ProjectRepository projectRepository,
                       UserRepository userRepository, AIService aiService) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.aiService = aiService;
    }
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    private Priority determinePriority(String title, String description, String dueDate) {

        try {

            PriorityRequest req = new PriorityRequest();
            req.setTitle(title);
            req.setDescription(description);
            req.setDueDate(dueDate);


            String p = aiService.suggestPriority(req).getPriority();

            return Priority.valueOf(p);

        } catch (Exception e) {

            e.printStackTrace();

            return Priority.MEDIUM;
        }
    }
    public Task createTask(TaskRequestDTO dto) {
        Project project = projectRepository.findById(dto.getProjectId())
                .orElseThrow(() -> new RuntimeException("Project not found"));
        User user = userRepository.findById(dto.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Task task = new Task();
        task.setTitle(dto.getTitle());
        task.setDescription(dto.getDescription());
        task.setDueDate(dto.getDueDate());
        task.setStatus(dto.getStatus() != null ? dto.getStatus() : TaskStatus.TODO);

        // שימוש ב-AI גם כאן
        task.setPriority(determinePriority(dto.getTitle(), dto.getDescription(), dto.getDueDate() != null ? dto.getDueDate().toString() : null));
        task.setProject(project);
        task.setUser(user);
        return taskRepository.save(task);
    }

    public void deleteTask(Long id) { taskRepository.deleteById(id); }

    public List<Task> getTasksByUserEmail(String email) {
        List<Task> tasks = taskRepository.findByUserEmail(email);

        // מעבר על המשימות ותיקון עדיפות אם היא ריקה או לא תקינה
        for (Task task : tasks) {
            // אם העדיפות היא MEDIUM אבל הכותרת מכילה מילים קריטיות - נעדכן
            String fullText = (task.getTitle() + " " + task.getDescription()).toLowerCase();
            if (task.getPriority() == Priority.MEDIUM) {
                if (fullText.contains("דחוף") || fullText.contains("קריטי") || fullText.contains("חמורה")) {
                    task.setPriority(Priority.HIGH);
                    taskRepository.save(task);
                }
            }
        }
        return tasks;
    }

    public Task updateTaskStatus(Long taskId, TaskStatus newStatus) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new RuntimeException("Task not found"));
        task.setStatus(newStatus);
        return taskRepository.save(task);
    }

    public Task updateTask(Long id, Task updateTask) {
        Task existingTask = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        existingTask.setTitle(updateTask.getTitle());
        existingTask.setDescription(updateTask.getDescription());
        existingTask.setDueDate(updateTask.getDueDate());
        existingTask.setStatus(updateTask.getStatus());
        existingTask.setPriority(updateTask.getPriority());

        if (updateTask.getProject() != null) {
            Project project = projectRepository.findById(updateTask.getProject().getId())
                    .orElseThrow(() -> new RuntimeException("Project not found"));
            existingTask.setProject(project);
        }
        return taskRepository.save(existingTask);
    }

    public Task createAndAssignTask(TaskRequestDTO dto, User currentManager) {
        User employee = userRepository.findById(dto.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("העובד לא נמצא במערכת"));

        if (employee.getManager() == null || !employee.getManager().getId().equals(currentManager.getId())) {
            throw new RuntimeException("אין הרשאה להקצות משימה לעובד זה");
        }

        Task task = new Task();
        task.setTitle(dto.getTitle());
        task.setDescription(dto.getDescription());
        task.setUser(employee);
        task.setStatus(TaskStatus.TODO);
        task.setDueDate(dto.getDueDate());

        // שימוש ב-AI כאן
        task.setPriority(determinePriority(dto.getTitle(), dto.getDescription(), dto.getDueDate() != null ? dto.getDueDate().toString() : null));
        if (dto.getProjectId() != null) {
            Project project = projectRepository.findById(dto.getProjectId())
                    .orElseThrow(() -> new RuntimeException("הפרויקט לא נמצא"));
            task.setProject(project);
        }

        return taskRepository.save(task);
    }

    public List<Task> getTasksAssignedByManager(String managerEmail) {
        return taskRepository.findTasksAssignedByManager(managerEmail);
    }
}