
using BuildTrackAI.DAL.EF;
using BuildTrackAI.DAL.Models;
using Microsoft.EntityFrameworkCore;

namespace BuildTrackAI.DAL.Repositories
{
    public class ProjectTaskRepository : IProjectTaskRepository
    {
        private readonly ApplicationDbContext _context;

        public ProjectTaskRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<ProjectTask>> GetAllAsync()
        {
            return await _context.ProjectTasks
                .Include(pt => pt.Project)
                .Include(pt => pt.AssignedTo)
                .Include(pt => pt.CreatedBy)
                .OrderByDescending(pt => pt.CreatedAt)
                .ToListAsync();
        }

        public async Task<List<ProjectTask>> GetByProjectIdAsync(Guid projectId)
        {
            return await _context.ProjectTasks
                .Where(pt => pt.ProjectId == projectId)
                .Include(pt => pt.Project)
                .Include(pt => pt.AssignedTo)
                .Include(pt => pt.CreatedBy)
                .OrderByDescending(pt => pt.CreatedAt)
                .ToListAsync();
        }

        public async Task<ProjectTask?> GetByIdAsync(Guid id)
        {
            return await _context.ProjectTasks
                .Include(pt => pt.Project)
                .Include(pt => pt.AssignedTo)
                .Include(pt => pt.CreatedBy)
                .FirstOrDefaultAsync(pt => pt.Id == id);
        }

        public async Task AddAsync(ProjectTask projectTask)
        {
            await _context.ProjectTasks.AddAsync(projectTask);
        }

        public void Update(ProjectTask projectTask)
        {
            _context.ProjectTasks.Update(projectTask);
        }

        public void Delete(ProjectTask projectTask)
        {
            _context.ProjectTasks.Remove(projectTask);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
