using BuildTrackAI.DAL.EF;
using BuildTrackAI.DAL.Models;
using Microsoft.EntityFrameworkCore;

namespace BuildTrackAI.DAL.Repositories
{
    public class SiteRepository : ISiteRepository
    {
        private readonly ApplicationDbContext _context;

        public SiteRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<Site>> GetByProjectIdAsync(Guid projectId)
        {
            return await _context.Sites
                .Include(s => s.Project)
                .Include(s => s.SiteManager)
                .Where(s => s.ProjectId == projectId)
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync();
        }

        public async Task<Site?> GetByIdAsync(Guid id)
        {
            return await _context.Sites
                .Include(s => s.Project)
                .Include(s => s.SiteManager)
                .FirstOrDefaultAsync(s => s.Id == id);
        }

        public async Task AddAsync(Site site)
        {
            await _context.Sites.AddAsync(site);
        }

        public void Update(Site site)
        {
            _context.Sites.Update(site);
        }

        public void Delete(Site site)
        {
            _context.Sites.Remove(site);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}