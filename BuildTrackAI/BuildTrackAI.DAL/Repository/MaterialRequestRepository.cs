using BuildTrackAI.DAL.Models;
using BuildTrackAI.DAL.EF;
using Microsoft.EntityFrameworkCore;

namespace BuildTrackAI.DAL.Repositories
{
    public class MaterialRequestRepository : IMaterialRequestRepository
    {
        private readonly ApplicationDbContext _context;

        public MaterialRequestRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<MaterialRequest> CreateAsync(
            MaterialRequest materialRequest)
        {
            await _context.MaterialRequests.AddAsync(materialRequest);
            await _context.SaveChangesAsync();

            return materialRequest;
        }

        public async Task<List<MaterialRequest>> GetByProjectIdAsync(
            Guid projectId)
        {
            return await _context.MaterialRequests
                .Include(x => x.Project)
                .Include(x => x.Material)
                .Include(x => x.RequestedBy)
                .Include(x => x.ReviewedBy)
                .Where(x => x.ProjectId == projectId)
                .OrderByDescending(x => x.RequestedAt)
                .ToListAsync();
        }

        public async Task<MaterialRequest?> GetByIdAsync(Guid id)
        {
            return await _context.MaterialRequests
                .Include(x => x.Project)
                .Include(x => x.Material)
                .Include(x => x.RequestedBy)
                .Include(x => x.ReviewedBy)
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        public async Task<MaterialRequest> UpdateAsync(
            MaterialRequest materialRequest)
        {
            _context.MaterialRequests.Update(materialRequest);
            await _context.SaveChangesAsync();

            return materialRequest;
        }
    }
}