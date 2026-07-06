package com.example.demo.controller;

import com.example.demo.dto.TaskRequestDTO;
import com.example.demo.dto.ProjectRequestDTO;
import com.example.demo.entity.Task;
import com.example.demo.entity.User;
import com.example.demo.entity.Project;
import com.example.demo.service.TaskService;
import com.example.demo.service.UserService;
import com.example.demo.service.ProjectService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/manager")
@CrossOrigin("*")
@PreAuthorize("hasAnyAuthority('MANAGER', 'ROLE_MANAGER')")
public class ManagerController {

    private final UserService userService;
    private final TaskService taskService;
    private final ProjectService projectService;

    public ManagerController(UserService userService, TaskService taskService, ProjectService projectService) {
        this.userService = userService;
        this.taskService = taskService;
        this.projectService = projectService;
    }

    @GetMapping("/my-employees")
    public ResponseEntity<?> getMyEmployees() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return ResponseEntity.status(401).body("שגיאה: הבקשה הגיעה ללא אובייקט אבטחה (Authentication)");
        }

        try {
            String email = authentication.getName();
            User currentManager = userService.getUserByEmail(email);

            if (currentManager == null) {
                return ResponseEntity.status(404).body("המנהל המחובר לא נמצא במערכת לפי האימייל: " + email);
            }

            List<User> employees = userService.getMyEmployees(currentManager.getId());
            return ResponseEntity.ok(employees);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("שגיאת שרת פנימית: " + e.getMessage());
        }
    }

    @GetMapping("/my-projects")
    public ResponseEntity<?> getMyProjects() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return ResponseEntity.status(401).body("שגיאה: הבקשה הגיעה ללא אובייקט אבטחה (Authentication)");
        }

        try {
            String email = authentication.getName();
            User currentManager = userService.getUserByEmail(email);

            if (currentManager == null) {
                return ResponseEntity.status(404).body("המנהל המחובר לא נמצא במערכת");
            }

            List<Project> projects = projectService.getProjectsByManagerId(currentManager.getId());
            return ResponseEntity.ok(projects);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("שגיאה בטעינת פרויקטים: " + e.getMessage());
        }
    }

    @PostMapping("/create-project")
    public ResponseEntity<?> createProject(@RequestBody ProjectRequestDTO dto) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return ResponseEntity.status(401).body("שגיאה: הבקשה הגיעה ללא אובייקט אבטחה (Authentication)");
        }

        try {
            String email = authentication.getName();
            User currentManager = userService.getUserByEmail(email);

            if (currentManager == null) {
                return ResponseEntity.status(404).body("המנהל המחובר לא נמצא במערכת");
            }

            Project newProject = projectService.createProject(dto, currentManager);
            return ResponseEntity.ok(newProject);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/assign-task")
    public ResponseEntity<?> assignTask(@RequestBody TaskRequestDTO dto) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return ResponseEntity.status(401).body("שגיאה: הבקשה הגיעה ללא אובייקט אבטחה (Authentication)");
        }

        try {
            String email = authentication.getName();
            User currentManager = userService.getUserByEmail(email);

            if (currentManager == null) {
                return ResponseEntity.status(404).body("המנהל המחובר לא נמצא במערכת לפי האימייל: " + email);
            }

            Task newTask = taskService.createAndAssignTask(dto, currentManager);
            return ResponseEntity.ok(newTask);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/assigned-tasks")
    public ResponseEntity<?> getAssignedTasks() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return ResponseEntity.status(401).body("שגיאה: הבקשה הגיעה ללא אובייקט אבטחה (Authentication)");
        }

        try {
            String managerEmail = authentication.getName();
            List<Task> tasks = taskService.getTasksAssignedByManager(managerEmail);
            return ResponseEntity.ok(tasks);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("שגיאה בטעינת משימות הצוות: " + e.getMessage());
        }
    }
}