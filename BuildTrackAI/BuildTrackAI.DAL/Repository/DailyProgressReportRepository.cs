
using BuildTrackAI.DAL.EF;
using BuildTrackAI.DAL.Entities;
using Microsoft.EntityFrameworkCore;

namespace BuildTrackAI.DAL.Repositories
{
    public class DailyProgressReportRepository : IDailyProgressReportRepository
    {
        private readonly ApplicationDbContext _context;

        public DailyProgressReportRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        // Create Daily Progress Report
        public async Task<DailyProgressReport> CreateAsync(
            DailyProgressReport report)
        {
            await _context.DailyProgressReports.AddAsync(report);
            await _context.SaveChangesAsync();

            return report;
        }

        // Get Reports By Project ID
        public async Task<List<DailyProgressReport>> GetByProjectIdAsync(
            Guid projectId)
        {
            return await _context.DailyProgressReports
                .Include(r => r.Project)
                .Include(r => r.Site)
                .Include(r => r.SubmittedBy)
                .Where(r => r.ProjectId == projectId)
                .OrderByDescending(r => r.WorkDate)
                .ToListAsync();
        }

        // Get Report By ID
        public async Task<DailyProgressReport?> GetByIdAsync(Guid id)
        {
            return await _context.DailyProgressReports
                .Include(r => r.Project)
                .Include(r => r.Site)
                .Include(r => r.SubmittedBy)
                .FirstOrDefaultAsync(r => r.Id == id);
        }

        // Update Daily Progress Report
        public async Task<DailyProgressReport> UpdateAsync(
            DailyProgressReport report)
        {
            _context.DailyProgressReports.Update(report);
            await _context.SaveChangesAsync();

            return report;
        }

        // Delete Daily Progress Report
        public async Task<bool> DeleteAsync(Guid id)
        {
            var report = await _context.DailyProgressReports
                .FirstOrDefaultAsync(r => r.Id == id);

            if (report == null)
            {
                return false;
            }

            _context.DailyProgressReports.Remove(report);
            await _context.SaveChangesAsync();

            return true;
        }

        public Task<Models.DailyProgressReport> CreateAsync(Models.DailyProgressReport report)
        {
            throw new NotImplementedException();
        }

        Task<List<Models.DailyProgressReport>> IDailyProgressReportRepository.GetByProjectIdAsync(Guid projectId)
        {
            throw new NotImplementedException();
        }

        Task<Models.DailyProgressReport?> IDailyProgressReportRepository.GetByIdAsync(Guid id)
        {
            throw new NotImplementedException();
        }

        public Task<Models.DailyProgressReport> UpdateAsync(Models.DailyProgressReport report)
        {
            throw new NotImplementedException();
        }
    }
}
