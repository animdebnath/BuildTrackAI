using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Repositories
{
    public interface IMaterialRepository
    {
        Task<List<Material>> GetByProjectIdAsync(Guid projectId);

        Task<Material?> GetByIdAsync(Guid id);

        Task AddAsync(Material material);

        void Update(Material material);

        void Delete(Material material);

        Task SaveChangesAsync();
    }
}