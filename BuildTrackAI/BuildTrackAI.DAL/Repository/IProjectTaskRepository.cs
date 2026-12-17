
using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Repositories
{
    public interface IProjectTaskRepository
    {
        Task<List<ProjectTask>> GetAllAsync();

        Task<List<ProjectTask>> GetByProjectIdAsync(Guid projectId);

        Task<ProjectTask?> GetByIdAsync(Guid id);

        Task AddAsync(ProjectTask projectTask);

        void Update(ProjectTask projectTask);

        void Delete(ProjectTask projectTask);

        Task SaveChangesAsync();
    }
}
