using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Repositories
{
    public interface ISiteRepository
    {
        Task<List<Site>> GetByProjectIdAsync(Guid projectId);

        Task<Site?> GetByIdAsync(Guid id);

        Task AddAsync(Site site);

        void Update(Site site);

        void Delete(Site site);

        Task SaveChangesAsync();
    }
}