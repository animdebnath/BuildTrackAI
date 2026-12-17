using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Repositories
{
    public interface IMaterialRequestRepository
    {
        Task<MaterialRequest> CreateAsync(
            MaterialRequest materialRequest);

        Task<List<MaterialRequest>> GetByProjectIdAsync(
            Guid projectId);

        Task<MaterialRequest?> GetByIdAsync(
            Guid id);

        Task<MaterialRequest> UpdateAsync(
            MaterialRequest materialRequest);
    }
}