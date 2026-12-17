
using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface ISiteIssueService
    {
        Task<SiteIssueResponseDto> CreateAsync(
            CreateSiteIssueDto dto,
            string userId);

        Task<IEnumerable<SiteIssueResponseDto>> GetByProjectAsync(
            Guid projectId,
            string userId);

        Task<IEnumerable<SiteIssueResponseDto>> GetBySiteAsync(
            Guid siteId,
            string userId);

        Task<SiteIssueResponseDto> GetByIdAsync(
            Guid id,
            string userId);

        Task<SiteIssueResponseDto> UpdateAsync(
            Guid id,
            UpdateSiteIssueDto dto,
            string userId);

        Task<bool> DeleteAsync(
            Guid id,
            string userId);
    }
}
