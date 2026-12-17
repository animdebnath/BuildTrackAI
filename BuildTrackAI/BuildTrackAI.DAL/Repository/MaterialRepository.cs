
using BuildTrackAI.DAL.EF;
using BuildTrackAI.DAL.Models;
using Microsoft.EntityFrameworkCore;

namespace BuildTrackAI.DAL.Repositories
{
    public class MaterialRepository : IMaterialRepository
    {
        private readonly ApplicationDbContext _context;

        public MaterialRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<Material>> GetByProjectIdAsync(Guid projectId)
        {
            return await _context.Materials
                .Include(m => m.Project)
                .Include(m => m.CreatedBy)
                .Where(m => m.ProjectId == projectId)
                .OrderByDescending(m => m.CreatedAt)
                .ToListAsync();
        }

        public async Task<Material?> GetByIdAsync(Guid id)
        {
            return await _context.Materials
                .Include(m => m.Project)
                .Include(m => m.CreatedBy)
                .FirstOrDefaultAsync(m => m.Id == id);
        }

        public async Task AddAsync(Material material)
        {
            await _context.Materials.AddAsync(material);
        }

        public void Update(Material material)
        {
            _context.Materials.Update(material);
        }

        public void Delete(Material material)
        {
            _context.Materials.Remove(material);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
