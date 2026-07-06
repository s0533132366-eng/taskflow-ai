package com.example.demo.ai.dto;

public class BreakdownRequest {
    private String title;
    private Long projectId;

    public BreakdownRequest(String title, Long projectId) {
        this.title = title;
        this.projectId = projectId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }

}
