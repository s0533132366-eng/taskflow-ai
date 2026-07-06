package com.example.demo.ai.dto;

import java.util.List;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AITaskDTO {

    private String title;
    private String priority;
    private Integer estimatedHours;
    private Integer dueInDays;
    private List<String> tags;

}