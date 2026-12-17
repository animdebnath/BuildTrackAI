
using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface IDailyProgressReportService
    {
        Task<DailyProgressReportResponseDto> CreateAsync(
            CreateDailyProgressReportDto dto,
            string userId);

        Task<IEnumerable<DailyProgressReportResponseDto>> GetByProjectAsync(
            Guid projectId,
            string userId);

        Task<DailyProgressReportResponseDto> GetByIdAsync(
            Guid id,
            string userId);

        Task<DailyProgressReportResponseDto> UpdateAsync(
            Guid id,
            UpdateDailyProgressReportDto dto,
            string userId);

        Task<bool> DeleteAsync(
            Guid id,
            string userId);
    }
}
