
using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Repositories
{
    public interface IProjectMemberRepository
    {
        Task<List<ProjectMember>> GetByProjectIdAsync(Guid projectId);

        Task<ProjectMember?> GetByIdAsync(Guid id);

        Task<ProjectMember?> GetByProjectAndUserAsync(
            Guid projectId,
            string userId);

        Task AddAsync(ProjectMember projectMember);

        void Update(ProjectMember projectMember);

        void Delete(ProjectMember projectMember);

        Task SaveChangesAsync();
    }
}
