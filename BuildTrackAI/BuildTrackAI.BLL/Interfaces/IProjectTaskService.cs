
using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface IProjectTaskService
    {
        Task<ProjectTaskResponseDto> CreateTaskAsync(
            CreateProjectTaskRequestDto request,
            string currentUserId);

        Task<List<ProjectTaskResponseDto>> GetAllTasksAsync();

        Task<List<ProjectTaskResponseDto>> GetTasksByProjectIdAsync(
            Guid projectId,
            string currentUserId);

        Task<ProjectTaskResponseDto?> GetTaskByIdAsync(
            Guid id,
            string currentUserId);

        Task<bool> UpdateTaskAsync(
            Guid id,
            UpdateProjectTaskRequestDto request,
            string currentUserId);

        Task<bool> DeleteTaskAsync(
            Guid id,
            string currentUserId);
    }
}
