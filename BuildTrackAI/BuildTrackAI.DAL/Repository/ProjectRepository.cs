
using BuildTrackAI.DAL.EF;
using BuildTrackAI.DAL.Models;
using Microsoft.EntityFrameworkCore;

namespace BuildTrackAI.DAL.Repositories
{
    public class ProjectRepository : IProjectRepository
    {
        private readonly ApplicationDbContext _context;

        public ProjectRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<Project>> GetAllAsync()
        {
            return await _context.Projects
                .Include(p => p.CreatedBy)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
        }

        public async Task<Project?> GetByIdAsync(Guid id)
        {
            return await _context.Projects
                .Include(p => p.CreatedBy)
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task AddAsync(Project project)
        {
            await _context.Projects.AddAsync(project);
        }

        public void Update(Project project)
        {
            _context.Projects.Update(project);
        }

        public void Delete(Project project)
        {
            _context.Projects.Remove(project);
        }

        // Get all members of a project
        public async Task<List<ProjectMember>> GetMembersAsync(Guid projectId)
        {
            return await _context.ProjectMembers
                .Include(pm => pm.User)
                .Where(pm => pm.ProjectId == projectId)
                .OrderBy(pm => pm.JoinedAt)
                .ToListAsync();
        }

        // Find a specific member
        public async Task<ProjectMember?> GetMemberAsync(
            Guid projectId, string userId)
        {
            return await _context.ProjectMembers
                .FirstOrDefaultAsync(pm =>
                    pm.ProjectId == projectId &&
                    pm.UserId == userId);
        }

        // Find a user by email
        public async Task<ApplicationUser?> GetUserByEmailAsync(string email)
        {
            var normalizedEmail = email.Trim().ToLower();

            return await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.Email != null &&
                    u.Email.ToLower() == normalizedEmail);
        }

        // Check whether the user created the project
        public async Task<bool> IsProjectOwnerAsync(
            Guid projectId, string userId)
        {
            return await _context.Projects
                .AnyAsync(p =>
                    p.Id == projectId &&
                    p.CreatedById == userId);
        }

        public async Task AddMemberAsync(ProjectMember member)
        {
            await _context.ProjectMembers.AddAsync(member);
        }

        public void RemoveMember(ProjectMember member)
        {
            _context.ProjectMembers.Remove(member);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
