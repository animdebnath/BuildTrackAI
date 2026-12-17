
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using BuildTrackAI.DAL.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.BLL.Services
{
    public class SiteService : ISiteService
    {
        private readonly ISiteRepository _siteRepository;
        private readonly IProjectRepository _projectRepository;
        private readonly IProjectMemberRepository _memberRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public SiteService(
            ISiteRepository siteRepository,
            IProjectRepository projectRepository,
            IProjectMemberRepository memberRepository,
            UserManager<ApplicationUser> userManager)
        {
            _siteRepository = siteRepository;
            _projectRepository = projectRepository;
            _memberRepository = memberRepository;
            _userManager = userManager;
        }

        private async Task<Project> GetProjectAsync(Guid projectId)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            return project;
        }

        private async Task EnsureCanViewAsync(
            Guid projectId,
            string userId)
        {
            var project = await GetProjectAsync(projectId);

            if (project.CreatedById == userId)
                return;

            var member = await _memberRepository
                .GetByProjectAndUserAsync(projectId, userId);

            if (member == null || !member.CanView)
                throw new UnauthorizedAccessException(
                    "You do not have permission to view this site.");
        }

        private async Task EnsureCanEditAsync(
            Guid projectId,
            string userId)
        {
            var project = await GetProjectAsync(projectId);

            if (project.CreatedById == userId)
                return;

            var member = await _memberRepository
                .GetByProjectAndUserAsync(projectId, userId);

            if (member == null || !member.CanEdit)
                throw new UnauthorizedAccessException(
                    "You do not have permission to edit this site.");
        }

        private async Task EnsureCanDeleteAsync(
            Guid projectId,
            string userId)
        {
            var project = await GetProjectAsync(projectId);

            if (project.CreatedById == userId)
                return;

            var member = await _memberRepository
                .GetByProjectAndUserAsync(projectId, userId);

            if (member == null || !member.CanDelete)
                throw new UnauthorizedAccessException(
                    "You do not have permission to delete this site.");
        }

        private async Task ValidateSiteManagerAsync(
            Guid projectId,
            string? siteManagerId)
        {
            if (string.IsNullOrWhiteSpace(siteManagerId))
                return;

            var manager = await _userManager.FindByIdAsync(siteManagerId);

            if (manager == null || !manager.IsActive)
                throw new ArgumentException(
                    "Site manager does not exist or is inactive.");

            var project = await GetProjectAsync(projectId);

            if (project.CreatedById == siteManagerId)
                return;

            var member = await _memberRepository
                .GetByProjectAndUserAsync(projectId, siteManagerId);

            if (member == null)
                throw new ArgumentException(
                    "Site manager must be a member of this project.");
        }

        public async Task<SiteResponseDto> CreateSiteAsync(
            CreateSiteRequestDto request,
            string currentUserId)
        {
            if (request.StartDate.Date > request.ExpectedEndDate.Date)
                throw new ArgumentException(
                    "Start date cannot be after expected end date.");

            await EnsureCanEditAsync(request.ProjectId, currentUserId);

            await ValidateSiteManagerAsync(
                request.ProjectId,
                request.SiteManagerId);

            var site = new Site
            {
                ProjectId = request.ProjectId,
                SiteName = request.SiteName.Trim(),
                Location = request.Location.Trim(),
                Description = request.Description?.Trim(),
                SiteManagerId = request.SiteManagerId,
                StartDate = request.StartDate,
                ExpectedEndDate = request.ExpectedEndDate,
                Status = "Planning",
                CreatedAt = DateTime.UtcNow
            };

            await _siteRepository.AddAsync(site);
            await _siteRepository.SaveChangesAsync();

            var createdSite = await _siteRepository.GetByIdAsync(site.Id);

            return MapToResponseDto(createdSite ?? site);
        }

        public async Task<List<SiteResponseDto>> GetSitesByProjectIdAsync(
            Guid projectId,
            string currentUserId)
        {
            await EnsureCanViewAsync(projectId, currentUserId);

            var sites = await _siteRepository
                .GetByProjectIdAsync(projectId);

            return sites.Select(MapToResponseDto).ToList();
        }

        public async Task<SiteResponseDto?> GetSiteByIdAsync(
            Guid id,
            string currentUserId)
        {
            var site = await _siteRepository.GetByIdAsync(id);

            if (site == null)
                return null;

            await EnsureCanViewAsync(site.ProjectId, currentUserId);

            return MapToResponseDto(site);
        }

        public async Task<bool> UpdateSiteAsync(
            Guid id,
            UpdateSiteRequestDto request,
            string currentUserId)
        {
            var site = await _siteRepository.GetByIdAsync(id);

            if (site == null)
                return false;

            await EnsureCanEditAsync(site.ProjectId, currentUserId);

            if (request.StartDate.Date > request.ExpectedEndDate.Date)
                throw new ArgumentException(
                    "Start date cannot be after expected end date.");

            var allowedStatuses = new[]
            {
                "Planning", "Active", "OnHold",
                "Completed", "Cancelled"
            };

            if (!allowedStatuses.Contains(request.Status))
                throw new ArgumentException("Invalid site status.");

            await ValidateSiteManagerAsync(
                site.ProjectId,
                request.SiteManagerId);

            site.SiteName = request.SiteName.Trim();
            site.Location = request.Location.Trim();
            site.Description = request.Description?.Trim();
            site.SiteManagerId = request.SiteManagerId;
            site.StartDate = request.StartDate;
            site.ExpectedEndDate = request.ExpectedEndDate;
            site.Status = request.Status;
            site.UpdatedAt = DateTime.UtcNow;

            _siteRepository.Update(site);
            await _siteRepository.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteSiteAsync(
            Guid id,
            string currentUserId)
        {
            var site = await _siteRepository.GetByIdAsync(id);

            if (site == null)
                return false;

            await EnsureCanDeleteAsync(site.ProjectId, currentUserId);

            _siteRepository.Delete(site);
            await _siteRepository.SaveChangesAsync();

            return true;
        }

        private static SiteResponseDto MapToResponseDto(Site site)
        {
            return new SiteResponseDto
            {
                Id = site.Id,
                ProjectId = site.ProjectId,
                ProjectName = site.Project?.ProjectName ?? string.Empty,
                SiteName = site.SiteName,
                Location = site.Location,
                Description = site.Description,
                SiteManagerId = site.SiteManagerId,
                SiteManagerName = site.SiteManager?.FullName,
                StartDate = site.StartDate,
                ExpectedEndDate = site.ExpectedEndDate,
                Status = site.Status,
                CreatedAt = site.CreatedAt,
                UpdatedAt = site.UpdatedAt
            };
        }
    }
}
