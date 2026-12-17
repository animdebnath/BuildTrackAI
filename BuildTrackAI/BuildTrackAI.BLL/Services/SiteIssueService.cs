
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using BuildTrackAI.DAL.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.BLL.Services
{
    public class SiteIssueService : ISiteIssueService
    {
        private readonly ISiteIssueRepository _issueRepository;
        private readonly IProjectRepository _projectRepository;
        private readonly IProjectMemberRepository _projectMemberRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public SiteIssueService(
            ISiteIssueRepository issueRepository,
            IProjectRepository projectRepository,
            IProjectMemberRepository projectMemberRepository,
            UserManager<ApplicationUser> userManager)
        {
            _issueRepository = issueRepository;
            _projectRepository = projectRepository;
            _projectMemberRepository = projectMemberRepository;
            _userManager = userManager;
        }

        public async Task<SiteIssueResponseDto> CreateAsync(
            CreateSiteIssueDto dto, string userId)
        {
            await CheckPermissionAsync(dto.ProjectId, userId, "edit");

            var project = await _projectRepository.GetByIdAsync(dto.ProjectId);

            if (!IsValidPriority(dto.Priority))
                throw new ArgumentException("Invalid issue priority.");

            if (dto.AssignedToId != null)
            {
                var assignedUser = await _userManager.FindByIdAsync(dto.AssignedToId);

                if (assignedUser == null)
                    throw new ArgumentException("Assigned user not found.");
            }

            var user = await _userManager.FindByIdAsync(userId);

            if (user == null)
                throw new UnauthorizedAccessException("User not found.");

            var issue = new SiteIssue
            {
                ProjectId = dto.ProjectId,
                Project = project,
                SiteId = dto.SiteId,
                IssueTitle = dto.IssueTitle,
                Description = dto.Description,
                Priority = dto.Priority,
                Status = "Open",
                ReportedById = userId,
                ReportedBy = user,
                AssignedToId = dto.AssignedToId,
                ReportedAt = DateTime.UtcNow
            };

            await _issueRepository.CreateAsync(issue);

            var created = await _issueRepository.GetByIdAsync(issue.Id);

            return MapToDto(created!);
        }

        public async Task<IEnumerable<SiteIssueResponseDto>> GetByProjectAsync(
            Guid projectId, string userId)
        {
            await CheckPermissionAsync(projectId, userId, "view");

            var issues = await _issueRepository.GetByProjectIdAsync(projectId);

            return issues.Select(MapToDto).ToList();
        }

        public async Task<IEnumerable<SiteIssueResponseDto>> GetBySiteAsync(
            Guid siteId, string userId)
        {
            var issues = await _issueRepository.GetBySiteIdAsync(siteId);

            foreach (var issue in issues)
                await CheckPermissionAsync(issue.ProjectId, userId, "view");

            return issues.Select(MapToDto).ToList();
        }

        public async Task<SiteIssueResponseDto> GetByIdAsync(
            Guid id, string userId)
        {
            var issue = await _issueRepository.GetByIdAsync(id);

            if (issue == null)
                throw new KeyNotFoundException("Site issue not found.");

            await CheckPermissionAsync(issue.ProjectId, userId, "view");

            return MapToDto(issue);
        }

        public async Task<SiteIssueResponseDto> UpdateAsync(
            Guid id, UpdateSiteIssueDto dto, string userId)
        {
            var issue = await _issueRepository.GetByIdAsync(id);

            if (issue == null)
                throw new KeyNotFoundException("Site issue not found.");

            await CheckPermissionAsync(issue.ProjectId, userId, "edit");

            if (!IsValidPriority(dto.Priority))
                throw new ArgumentException("Invalid issue priority.");

            if (!IsValidStatus(dto.Status))
                throw new ArgumentException("Invalid issue status.");

            if (dto.AssignedToId != null)
            {
                var assignedUser = await _userManager.FindByIdAsync(dto.AssignedToId);

                if (assignedUser == null)
                    throw new ArgumentException("Assigned user not found.");
            }

            issue.IssueTitle = dto.IssueTitle;
            issue.Description = dto.Description;
            issue.Priority = dto.Priority;
            issue.Status = dto.Status;
            issue.AssignedToId = dto.AssignedToId;
            issue.ResolutionNotes = dto.ResolutionNotes;

            if (dto.Status == "Resolved" || dto.Status == "Closed")
            {
                issue.ResolvedAt ??= DateTime.UtcNow;
            }
            else
            {
                issue.ResolvedAt = null;
            }

            await _issueRepository.UpdateAsync(issue);

            var updated = await _issueRepository.GetByIdAsync(id);

            return MapToDto(updated!);
        }

        public async Task<bool> DeleteAsync(Guid id, string userId)
        {
            var issue = await _issueRepository.GetByIdAsync(id);

            if (issue == null)
                throw new KeyNotFoundException("Site issue not found.");

            await CheckPermissionAsync(issue.ProjectId, userId, "edit");

            return await _issueRepository.DeleteAsync(id);
        }

        private async Task CheckPermissionAsync(
            Guid projectId, string userId, string permission)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            if (project.CreatedById == userId)
                return;

            var member = await _projectMemberRepository
                .GetByProjectAndUserAsync(projectId, userId);

            if (member == null)
                throw new UnauthorizedAccessException(
                    "You are not a member of this project.");

            bool allowed = permission switch
            {
                "view" => member.CanView,
                "edit" => member.CanEdit,
                _ => false
            };

            if (!allowed)
                throw new UnauthorizedAccessException(
                    "You do not have permission to perform this action.");
        }

        private static bool IsValidPriority(string priority)
        {
            return new[] { "Low", "Medium", "High", "Critical" }
                .Contains(priority, StringComparer.OrdinalIgnoreCase);
        }

        private static bool IsValidStatus(string status)
        {
            return new[] { "Open", "In Progress", "Resolved", "Closed" }
                .Contains(status, StringComparer.OrdinalIgnoreCase);
        }

        private static SiteIssueResponseDto MapToDto(SiteIssue issue)
        {
            return new SiteIssueResponseDto
            {
                Id = issue.Id,
                ProjectId = issue.ProjectId,
                ProjectName = issue.Project?.ProjectName ?? string.Empty,
                SiteId = issue.SiteId,
                SiteName = issue.Site?.SiteName ?? string.Empty,
                IssueTitle = issue.IssueTitle,
                Description = issue.Description,
                Priority = issue.Priority,
                Status = issue.Status,
                ReportedById = issue.ReportedById,
                ReportedByName = issue.ReportedBy?.FullName ?? string.Empty,
                AssignedToId = issue.AssignedToId,
                AssignedToName = issue.AssignedTo?.FullName,
                ReportedAt = issue.ReportedAt,
                ResolvedAt = issue.ResolvedAt,
                ResolutionNotes = issue.ResolutionNotes
            };
        }
    }
}
