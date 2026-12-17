
using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Repositories
{
    public interface IDailyProgressReportRepository
    {
        Task<DailyProgressReport> CreateAsync(
            DailyProgressReport report);

        Task<List<DailyProgressReport>> GetByProjectIdAsync(
            Guid projectId);

        Task<DailyProgressReport?> GetByIdAsync(
            Guid id);

        Task<DailyProgressReport> UpdateAsync(
            DailyProgressReport report);

        Task<bool> DeleteAsync(Guid id);
    }
}
