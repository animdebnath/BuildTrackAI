
using BuildTrackAI.DAL.EF;
using BuildTrackAI.DAL.Models;
using Microsoft.EntityFrameworkCore;

namespace BuildTrackAI.DAL.Repositories
{
    public class SiteIssueRepository : ISiteIssueRepository
    {
        private readonly ApplicationDbContext _context;

        public SiteIssueRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<SiteIssue> CreateAsync(SiteIssue issue)
        {
            await _context.SiteIssues.AddAsync(issue);
            await _context.SaveChangesAsync();
            return issue;
        }

        public async Task<List<SiteIssue>> GetByProjectIdAsync(Guid projectId)
        {
            return await _context.SiteIssues
                .Include(i => i.Project)
                .Include(i => i.Site)
                .Include(i => i.ReportedBy)
                .Include(i => i.AssignedTo)
                .Where(i => i.ProjectId == projectId)
                .OrderByDescending(i => i.ReportedAt)
                .ToListAsync();
        }

        public async Task<List<SiteIssue>> GetBySiteIdAsync(Guid siteId)
        {
            return await _context.SiteIssues
                .Include(i => i.Project)
                .Include(i => i.Site)
                .Include(i => i.ReportedBy)
                .Include(i => i.AssignedTo)
                .Where(i => i.SiteId == siteId)
                .OrderByDescending(i => i.ReportedAt)
                .ToListAsync();
        }

        public async Task<SiteIssue?> GetByIdAsync(Guid id)
        {
            return await _context.SiteIssues
                .Include(i => i.Project)
                .Include(i => i.Site)
                .Include(i => i.ReportedBy)
                .Include(i => i.AssignedTo)
                .FirstOrDefaultAsync(i => i.Id == id);
        }

        public async Task<SiteIssue> UpdateAsync(SiteIssue issue)
        {
            _context.SiteIssues.Update(issue);
            await _context.SaveChangesAsync();
            return issue;
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var issue = await _context.SiteIssues
                .FirstOrDefaultAsync(i => i.Id == id);

            if (issue == null)
                return false;

            _context.SiteIssues.Remove(issue);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
