
using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Repositories
{
    public interface ISiteIssueRepository
    {
        Task<SiteIssue> CreateAsync(SiteIssue issue);

        Task<List<SiteIssue>> GetByProjectIdAsync(Guid projectId);

        Task<List<SiteIssue>> GetBySiteIdAsync(Guid siteId);

        Task<SiteIssue?> GetByIdAsync(Guid id);

        Task<SiteIssue> UpdateAsync(SiteIssue issue);

        Task<bool> DeleteAsync(Guid id);
    }
}
