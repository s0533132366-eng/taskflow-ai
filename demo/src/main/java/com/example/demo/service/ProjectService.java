package com.example.demo.service;

import com.example.demo.dto.ProjectRequestDTO;
import com.example.demo.entity.Project;
import com.example.demo.entity.TaskNotFoundException;
import com.example.demo.entity.User;
import com.example.demo.repository.ProjectRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectService {
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public ProjectService(ProjectRepository projectRepository, UserRepository userRepository){
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    public List<Project> getProjectsByManagerId(Long managerId) {
        return projectRepository.findByUserId(managerId);
    }

    public List<Project> getAllProject() {
        return projectRepository.findAll();
    }

    public List<Project> getProjectsByUserEmail(String email) {
        return projectRepository.findByUserEmail(email);
    }

    public Project createProject(ProjectRequestDTO dto, User currentManager) {
        Project project = new Project();
        project.setName(dto.name);
        project.setDescription(dto.description);
        project.setUser(currentManager);

        return projectRepository.save(project);
    }

    public void deleteProject(Long id) {
        projectRepository.deleteById(id);
    }

    public Project updateProject(Long id, Project updateProject) {
        Project existingProject = projectRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException("Project not found"));

        existingProject.setName(updateProject.getName());
        existingProject.setDescription(updateProject.getDescription());

        return projectRepository.save(existingProject);
    }
}