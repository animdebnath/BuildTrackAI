
using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface IProjectExpenseService
    {
        Task<ProjectExpenseResponseDto> CreateAsync(
            CreateProjectExpenseDto dto,
            string userId);

        Task<IEnumerable<ProjectExpenseResponseDto>> GetByProjectAsync(
            Guid projectId,
            string userId);

        Task<ProjectExpenseResponseDto> GetByIdAsync(
            Guid id,
            string userId);

        Task<ProjectExpenseResponseDto> UpdateAsync(
            Guid id,
            UpdateProjectExpenseDto dto,
            string userId);

        Task<bool> DeleteAsync(
            Guid id,
            string userId);
    }
}
