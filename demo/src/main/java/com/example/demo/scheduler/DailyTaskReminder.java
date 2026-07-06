package com.example.demo.scheduler;

import com.example.demo.entity.Task;
import com.example.demo.repository.TaskRepository;
import com.example.demo.service.EmailService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.util.List;

@Component
public class DailyTaskReminder {

    private final TaskRepository taskRepository;
    private final EmailService emailService;

    public DailyTaskReminder(TaskRepository taskRepository, EmailService emailService) {
        this.taskRepository = taskRepository;
        this.emailService = emailService;
    }

    @Scheduled(cron = "0 0 8 * * *") //
    public void notifyUsersAboutDeadlines() {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        List<Task> upcomingTasks = taskRepository.findByDueDate(tomorrow);
        System.out.println("DEBUG: Found " + upcomingTasks.size() + " tasks for date " + tomorrow);
        for (Task task : upcomingTasks) {
            String email = task.getUser().getEmail();
            String subject = "תזכורת: משימה להגשה מחר";
            String content = "שלום, \n\nהמשימה '" + task.getTitle() + "' מוגדרת להגשה מחר (" + tomorrow + ").\nנא לוודא שהעבודה מתקדמת.";

            emailService.sendEmail(email, subject, content);
            System.out.println("Email sent to: " + email + " for task: " + task.getTitle());
        }
    }
}