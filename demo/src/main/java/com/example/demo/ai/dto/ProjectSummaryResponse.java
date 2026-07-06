package com.example.demo.ai.dto;

import java.util.List;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProjectSummaryResponse {

    private String summary;
    private int totalTasks;
    private int highPriority;
    private int mediumPriority;
    private int lowPriority;
    private List<String> risks;

}