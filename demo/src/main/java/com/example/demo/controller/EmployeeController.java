package com.example.demo.controller;

import com.example.demo.entity.Task;
import com.example.demo.enums.TaskStatus;
import com.example.demo.service.TaskService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/employee")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class EmployeeController {

    private final TaskService taskService;

    public EmployeeController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/my-tasks")
    @PreAuthorize("hasAnyAuthority('ROLE_EMPLOYEE', 'EMPLOYEE')")
    public ResponseEntity<?> getMyTasks(Authentication authentication) {
        try {
            String email = authentication.getName();
            List<Task> tasks = taskService.getTasksByUserEmail(email);
            return ResponseEntity.ok(tasks);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("שגיאה בטעינת המשימות: " + e.getMessage());
        }
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyAuthority('ROLE_EMPLOYEE', 'EMPLOYEE')")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestParam TaskStatus status,
            Authentication authentication) {

        try {
            Task updatedTask = taskService.updateTaskStatus(id, status);
            return ResponseEntity.ok(updatedTask);
        } catch (Exception e) {
            return ResponseEntity.status(400).body("שגיאה בעדכון סטטוס המשימה: " + e.getMessage());
        }
    }
}