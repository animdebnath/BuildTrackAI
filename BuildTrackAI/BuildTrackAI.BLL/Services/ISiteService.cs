using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface ISiteService
    {
        Task<SiteResponseDto> CreateSiteAsync(
            CreateSiteRequestDto request,
            string currentUserId);

        Task<List<SiteResponseDto>> GetSitesByProjectIdAsync(
            Guid projectId,
            string currentUserId);

        Task<SiteResponseDto?> GetSiteByIdAsync(
            Guid id,
            string currentUserId);

        Task<bool> UpdateSiteAsync(
            Guid id,
            UpdateSiteRequestDto request,
            string currentUserId);

        Task<bool> DeleteSiteAsync(
            Guid id,
            string currentUserId);
    }
}