package com.example.demo.ai.dto;

import java.util.List;

public class BreakdownResponse {

    private List<AITaskDTO> tasks;

    public BreakdownResponse() {
    }

    public BreakdownResponse(List<AITaskDTO> tasks) {
        this.tasks = tasks;
    }

    public List<AITaskDTO> getTasks() {
        return tasks;
    }

    public void setTasks(List<AITaskDTO> tasks) {
        this.tasks = tasks;
    }
}