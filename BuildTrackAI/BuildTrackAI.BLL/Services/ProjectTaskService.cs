
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using BuildTrackAI.DAL.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.BLL.Services
{
    public class ProjectTaskService : IProjectTaskService
    {
        private readonly IProjectTaskRepository _taskRepository;
        private readonly IProjectRepository _projectRepository;
        private readonly IProjectMemberRepository _memberRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public ProjectTaskService(
            IProjectTaskRepository taskRepository,
            IProjectRepository projectRepository,
            IProjectMemberRepository memberRepository,
            UserManager<ApplicationUser> userManager)
        {
            _taskRepository = taskRepository;
            _projectRepository = projectRepository;
            _memberRepository = memberRepository;
            _userManager = userManager;
        }

        public async Task<ProjectTaskResponseDto> CreateTaskAsync(
            CreateProjectTaskRequestDto request,
            string currentUserId)
        {
            if (request.StartDate > request.DueDate)
                throw new ArgumentException("Start date cannot be after due date.");

            var project = await _projectRepository.GetByIdAsync(request.ProjectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            await EnsureCanEditAsync(request.ProjectId, currentUserId);

            if (!new[] { "Low", "Medium", "High", "Critical" }
                .Contains(request.Priority))
                throw new ArgumentException("Invalid task priority.");

            ApplicationUser? assignedUser = null;

            if (!string.IsNullOrWhiteSpace(request.AssignedToId))
            {
                assignedUser = await _userManager.FindByIdAsync(request.AssignedToId);

                if (assignedUser == null || !assignedUser.IsActive)
                    throw new ArgumentException("Assigned user not found or inactive.");

                var isOwner = project.CreatedById == request.AssignedToId;
                var member = await _memberRepository.GetByProjectAndUserAsync(
                    request.ProjectId, request.AssignedToId);

                if (!isOwner && member == null)
                    throw new ArgumentException(
                        "Assigned user must belong to this project.");
            }

            var task = new ProjectTask
            {
                ProjectId = request.ProjectId,
                TaskName = request.TaskName.Trim(),
                Description = request.Description,
                StartDate = request.StartDate,
                DueDate = request.DueDate,
                Priority = request.Priority,
                Status = "Pending",
                ProgressPercentage = 0,
                AssignedToId = request.AssignedToId,
                CreatedById = currentUserId
            };

            await _taskRepository.AddAsync(task);
            await _taskRepository.SaveChangesAsync();

            var createdTask = await _taskRepository.GetByIdAsync(task.Id);

            return MapToResponseDto(createdTask ?? task);
        }

        public async Task<List<ProjectTaskResponseDto>> GetAllTasksAsync()
        {
            var tasks = await _taskRepository.GetAllAsync();

            return tasks.Select(MapToResponseDto).ToList();
        }

        public async Task<List<ProjectTaskResponseDto>> GetTasksByProjectIdAsync(
            Guid projectId,
            string currentUserId)
        {
            await EnsureCanViewAsync(projectId, currentUserId);

            var tasks = await _taskRepository.GetByProjectIdAsync(projectId);

            return tasks.Select(MapToResponseDto).ToList();
        }

        public async Task<ProjectTaskResponseDto?> GetTaskByIdAsync(
            Guid id,
            string currentUserId)
        {
            var task = await _taskRepository.GetByIdAsync(id);

            if (task == null)
                return null;

            await EnsureCanViewAsync(task.ProjectId, currentUserId);

            return MapToResponseDto(task);
        }

        public async Task<bool> UpdateTaskAsync(
            Guid id,
            UpdateProjectTaskRequestDto request,
            string currentUserId)
        {
            var task = await _taskRepository.GetByIdAsync(id);

            if (task == null)
                return false;

            await EnsureCanEditAsync(task.ProjectId, currentUserId);

            if (request.StartDate > request.DueDate)
                throw new ArgumentException("Start date cannot be after due date.");

            if (!new[] { "Low", "Medium", "High", "Critical" }
                .Contains(request.Priority))
                throw new ArgumentException("Invalid task priority.");

            if (!new[] { "Pending", "InProgress", "Completed", "OnHold", "Cancelled" }
                .Contains(request.Status))
                throw new ArgumentException("Invalid task status.");

            if (request.ProgressPercentage < 0 || request.ProgressPercentage > 100)
                throw new ArgumentException("Progress must be between 0 and 100.");

            if (request.Status == "Completed" &&
                request.ProgressPercentage != 100)
                throw new ArgumentException(
                    "Completed tasks must have 100% progress.");

            if (request.Status != "Completed" &&
                request.ProgressPercentage == 100)
                throw new ArgumentException(
                    "100% progress requires Completed status.");

            if (!string.IsNullOrWhiteSpace(request.AssignedToId))
            {
                var assignedUser = await _userManager.FindByIdAsync(
                    request.AssignedToId);

                if (assignedUser == null || !assignedUser.IsActive)
                    throw new ArgumentException("Assigned user not found or inactive.");

                var project = await _projectRepository.GetByIdAsync(task.ProjectId);

                var isOwner = project?.CreatedById == request.AssignedToId;
                var member = await _memberRepository.GetByProjectAndUserAsync(
                    task.ProjectId, request.AssignedToId);

                if (!isOwner && member == null)
                    throw new ArgumentException(
                        "Assigned user must belong to this project.");
            }

            task.TaskName = request.TaskName.Trim();
            task.Description = request.Description;
            task.StartDate = request.StartDate;
            task.DueDate = request.DueDate;
            task.Priority = request.Priority;
            task.Status = request.Status;
            task.ProgressPercentage = request.ProgressPercentage;
            task.AssignedToId = request.AssignedToId;

            if (request.Status == "Completed")
                task.CompletedAt ??= DateTime.UtcNow;
            else
                task.CompletedAt = null;

            task.UpdatedAt = DateTime.UtcNow;

            _taskRepository.Update(task);
            await _taskRepository.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteTaskAsync(
            Guid id,
            string currentUserId)
        {
            var task = await _taskRepository.GetByIdAsync(id);

            if (task == null)
                return false;

            await EnsureCanDeleteAsync(task.ProjectId, currentUserId);

            _taskRepository.Delete(task);
            await _taskRepository.SaveChangesAsync();

            return true;
        }

        private async Task EnsureCanViewAsync(
            Guid projectId,
            string userId)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            if (project.CreatedById == userId)
                return;

            var member = await _memberRepository.GetByProjectAndUserAsync(
                projectId, userId);

            if (member == null || !member.CanView)
                throw new UnauthorizedAccessException(
                    "You do not have permission to view this project.");
        }

        private async Task EnsureCanEditAsync(
            Guid projectId,
            string userId)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            if (project.CreatedById == userId)
                return;

            var member = await _memberRepository.GetByProjectAndUserAsync(
                projectId, userId);

            if (member == null || !member.CanEdit)
                throw new UnauthorizedAccessException(
                    "You do not have permission to edit this project.");
        }

        private async Task EnsureCanDeleteAsync(
            Guid projectId,
            string userId)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            if (project.CreatedById == userId)
                return;

            var member = await _memberRepository.GetByProjectAndUserAsync(
                projectId, userId);

            if (member == null || !member.CanDelete)
                throw new UnauthorizedAccessException(
                    "You do not have permission to delete tasks in this project.");
        }

        private static ProjectTaskResponseDto MapToResponseDto(
            ProjectTask task)
        {
            return new ProjectTaskResponseDto
            {
                Id = task.Id,
                ProjectId = task.ProjectId,
                ProjectName = task.Project?.ProjectName ?? string.Empty,
                TaskName = task.TaskName,
                Description = task.Description,
                StartDate = task.StartDate,
                DueDate = task.DueDate,
                CompletedAt = task.CompletedAt,
                Priority = task.Priority,
                Status = task.Status,
                ProgressPercentage = task.ProgressPercentage,
                AssignedToId = task.AssignedToId,
                AssignedToName = task.AssignedTo?.FullName,
                CreatedById = task.CreatedById,
                CreatedByName = task.CreatedBy?.FullName ?? string.Empty,
                CreatedAt = task.CreatedAt,
                UpdatedAt = task.UpdatedAt
            };
        }
    }
}
