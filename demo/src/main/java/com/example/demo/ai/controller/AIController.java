package com.example.demo.ai.controller;

import com.example.demo.ai.dto.PriorityRequest;
import com.example.demo.ai.dto.PriorityResponse;
import com.example.demo.ai.dto.ProjectDashboardResponse;
import com.example.demo.ai.dto.ProjectSummaryResponse;
import com.example.demo.ai.service.AIService;
import com.example.demo.entity.Task;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ai")
@CrossOrigin("*")
public class AIController {

    private final AIService aiService;

    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/priority")
    @PreAuthorize("hasAnyAuthority('MANAGER', 'EMPLOYEE', 'ROLE_MANAGER', 'ROLE_EMPLOYEE')")
    public PriorityResponse suggestPriority(@RequestBody PriorityRequest request) {
        return aiService.suggestPriority(request);
    }

    @PostMapping("/optimize")
    @PreAuthorize("hasAnyAuthority('MANAGER', 'EMPLOYEE', 'ROLE_MANAGER', 'ROLE_EMPLOYEE')")
    public Task optimizeTask(@RequestBody Task task) {
        return aiService.optimizeTask(task);
    }

    @GetMapping("/summary/{projectId}")
    @PreAuthorize("hasAnyAuthority('MANAGER', 'EMPLOYEE', 'ROLE_MANAGER', 'ROLE_EMPLOYEE')")
    public ProjectSummaryResponse summarize(@PathVariable Long projectId) {
        return aiService.summarizeProject(projectId);
    }

    @GetMapping("/dashboard/{projectId}")
    @PreAuthorize("hasAnyAuthority('MANAGER', 'EMPLOYEE', 'ROLE_MANAGER', 'ROLE_EMPLOYEE')")
    public ProjectDashboardResponse dashboard(@PathVariable Long projectId) {
        return aiService.getDashboard(projectId);
    }
}