package com.example.demo.repository;

import com.example.demo.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    @Query("SELECT t FROM Task t WHERE t.user.email = :email")
    List<Task> findByUserEmail(@Param("email") String email);

    @Query("SELECT t FROM Task t WHERE t.dueDate = :date")
    List<Task> findByDueDate(@Param("date") LocalDate date);

    @Query("SELECT t FROM Task t WHERE t.user.manager.email = :managerEmail")
    List<Task> findTasksAssignedByManager(@Param("managerEmail") String managerEmail);

    @Query("SELECT t FROM Task t WHERE t.project.id = :projectId")
    List<Task> findByProjectId(@Param("projectId") Long projectId);

}