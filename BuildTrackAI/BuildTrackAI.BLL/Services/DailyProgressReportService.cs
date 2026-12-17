
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using BuildTrackAI.DAL.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.BLL.Services
{
    public class DailyProgressReportService : IDailyProgressReportService
    {
        private readonly IDailyProgressReportRepository _reportRepository;
        private readonly IProjectRepository _projectRepository;
        private readonly IProjectMemberRepository _projectMemberRepository;
        private readonly ISiteRepository _siteRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public DailyProgressReportService(
            IDailyProgressReportRepository reportRepository,
            IProjectRepository projectRepository,
            IProjectMemberRepository projectMemberRepository,
            ISiteRepository siteRepository,
            UserManager<ApplicationUser> userManager)
        {
            _reportRepository = reportRepository;
            _projectRepository = projectRepository;
            _projectMemberRepository = projectMemberRepository;
            _siteRepository = siteRepository;
            _userManager = userManager;
        }

        public async Task<DailyProgressReportResponseDto> CreateAsync(
            CreateDailyProgressReportDto dto,
            string userId)
        {
            await CheckPermissionAsync(dto.ProjectId, userId, "edit");

            var site = await _siteRepository.GetByIdAsync(dto.SiteId);

            if (site == null || site.ProjectId != dto.ProjectId)
                throw new KeyNotFoundException(
                    "Site not found in this project.");

            if (dto.CompletionPercentage < 0 ||
                dto.CompletionPercentage > 100)
                throw new ArgumentException(
                    "Completion percentage must be between 0 and 100.");

            if (dto.NumberOfWorkers < 0)
                throw new ArgumentException(
                    "Number of workers cannot be negative.");

            var project = await _projectRepository.GetByIdAsync(dto.ProjectId);
            var user = await _userManager.FindByIdAsync(userId);

            var report = new DailyProgressReport
            {
                ProjectId = dto.ProjectId,
                Project = project,
                SiteId = dto.SiteId,
                Site = site,
                SubmittedById = userId,
                SubmittedBy = user,
                WorkDescription = dto.WorkDescription,
                WorkDate = dto.WorkDate,
                CompletionPercentage = dto.CompletionPercentage,
                NumberOfWorkers = dto.NumberOfWorkers,
                WeatherCondition = dto.WeatherCondition,
                Challenges = dto.Challenges,
                AdditionalNotes = dto.AdditionalNotes,
                SubmittedAt = DateTime.UtcNow
            };

            await _reportRepository.CreateAsync(report);

            return MapToDto(report);
        }

        public async Task<IEnumerable<DailyProgressReportResponseDto>>
            GetByProjectAsync(Guid projectId, string userId)
        {
            await CheckPermissionAsync(projectId, userId, "view");

            var reports = await _reportRepository.GetByProjectIdAsync(projectId);

            return reports.Select(MapToDto).ToList();
        }

        public async Task<DailyProgressReportResponseDto> GetByIdAsync(
            Guid id,
            string userId)
        {
            var report = await _reportRepository.GetByIdAsync(id);

            if (report == null)
                throw new KeyNotFoundException(
                    "Daily progress report not found.");

            await CheckPermissionAsync(report.ProjectId, userId, "view");

            return MapToDto(report);
        }

        public async Task<DailyProgressReportResponseDto> UpdateAsync(
            Guid id,
            UpdateDailyProgressReportDto dto,
            string userId)
        {
            var report = await _reportRepository.GetByIdAsync(id);

            if (report == null)
                throw new KeyNotFoundException(
                    "Daily progress report not found.");

            await CheckPermissionAsync(report.ProjectId, userId, "edit");

            if (dto.CompletionPercentage < 0 ||
                dto.CompletionPercentage > 100)
                throw new ArgumentException(
                    "Completion percentage must be between 0 and 100.");

            if (dto.NumberOfWorkers < 0)
                throw new ArgumentException(
                    "Number of workers cannot be negative.");

            report.WorkDescription = dto.WorkDescription;
            report.WorkDate = dto.WorkDate;
            report.CompletionPercentage = dto.CompletionPercentage;
            report.NumberOfWorkers = dto.NumberOfWorkers;
            report.WeatherCondition = dto.WeatherCondition;
            report.Challenges = dto.Challenges;
            report.AdditionalNotes = dto.AdditionalNotes;

            await _reportRepository.UpdateAsync(report);

            return MapToDto(report);
        }

        public async Task<bool> DeleteAsync(Guid id, string userId)
        {
            var report = await _reportRepository.GetByIdAsync(id);

            if (report == null)
                throw new KeyNotFoundException(
                    "Daily progress report not found.");

            await CheckPermissionAsync(report.ProjectId, userId, "edit");

            return await _reportRepository.DeleteAsync(id);
        }

        private async Task CheckPermissionAsync(
            Guid projectId,
            string userId,
            string permission)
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

        private static DailyProgressReportResponseDto MapToDto(
            DailyProgressReport report)
        {
            return new DailyProgressReportResponseDto
            {
                Id = report.Id,
                ProjectId = report.ProjectId,
                ProjectName = report.Project?.ProjectName ?? string.Empty,
                SiteId = report.SiteId,
                SiteName = report.Site?.SiteName ?? string.Empty,
                SubmittedById = report.SubmittedById,
                SubmittedByName = report.SubmittedBy?.FullName ?? string.Empty,
                WorkDescription = report.WorkDescription,
                WorkDate = report.WorkDate,
                CompletionPercentage = report.CompletionPercentage,
                NumberOfWorkers = report.NumberOfWorkers,
                WeatherCondition = report.WeatherCondition,
                Challenges = report.Challenges,
                AdditionalNotes = report.AdditionalNotes,
                SubmittedAt = report.SubmittedAt
            };
        }
    }
}
