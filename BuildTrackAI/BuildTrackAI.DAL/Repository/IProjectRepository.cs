
using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Repositories
{
    public interface IProjectRepository
    {
        Task<List<Project>> GetAllAsync();
        Task<Project?> GetByIdAsync(Guid id);
        Task AddAsync(Project project);
        void Update(Project project);
        void Delete(Project project);
        Task SaveChangesAsync();

        // Project Members
        Task<List<ProjectMember>> GetMembersAsync(Guid projectId);
        Task<ProjectMember?> GetMemberAsync(Guid projectId, string userId);
        Task<ApplicationUser?> GetUserByEmailAsync(string email);
        Task<bool> IsProjectOwnerAsync(Guid projectId, string userId);
        Task AddMemberAsync(ProjectMember member);
        void RemoveMember(ProjectMember member);
    }
}
