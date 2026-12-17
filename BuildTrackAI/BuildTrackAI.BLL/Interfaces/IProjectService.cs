
using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface IProjectService
    {
        Task<ProjectResponseDto> CreateProjectAsync(
            CreateProjectRequestDto request,
            string userId
        );

        Task<List<ProjectResponseDto>> GetAllProjectsAsync();

        Task<ProjectResponseDto?> GetProjectByIdAsync(Guid id);

        Task<bool> UpdateProjectAsync(
            Guid id,
            UpdateProjectRequestDto request
        );

        Task<bool> UpdateProjectImageAsync(
            Guid id,
            string imageUrl
        );

        Task<bool> DeleteProjectAsync(Guid id);
    }
}
