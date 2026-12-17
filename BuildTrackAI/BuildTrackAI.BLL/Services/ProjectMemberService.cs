
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using BuildTrackAI.DAL.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.BLL.Services
{
    public class ProjectMemberService : IProjectMemberService
    {
        private readonly IProjectMemberRepository _memberRepository;
        private readonly IProjectRepository _projectRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public ProjectMemberService(
            IProjectMemberRepository memberRepository,
            IProjectRepository projectRepository,
            UserManager<ApplicationUser> userManager)
        {
            _memberRepository = memberRepository;
            _projectRepository = projectRepository;
            _userManager = userManager;
        }

        public async Task<ProjectMemberResponseDto> AddMemberAsync(
            AddProjectMemberRequestDto request,
            string currentUserId)
        {
            var project = await _projectRepository.GetByIdAsync(
                request.ProjectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            if (project.CreatedById != currentUserId)
                throw new UnauthorizedAccessException(
                    "Only the project owner can add members.");

            var user = await _userManager.FindByEmailAsync(
                request.Email.Trim());

            if (user == null)
                throw new ArgumentException(
                    "No registered user found with this email.");

            if (!user.IsActive)
                throw new ArgumentException(
                    "This user account is inactive.");

            var allowedRoles = new[]
            {
                "ProjectManager",
                "SiteEngineer",
                "Worker",
                "Member"
            };

            if (!allowedRoles.Contains(request.Role))
                throw new ArgumentException("Invalid project member role.");

            if (request.CanEdit && !request.CanView)
                throw new ArgumentException(
                    "View permission is required before edit permission.");

            if (request.CanDelete && !request.CanEdit)
                throw new ArgumentException(
                    "Edit permission is required before delete permission.");

            var existingMember =
                await _memberRepository.GetByProjectAndUserAsync(
                    request.ProjectId,
                    user.Id);

            if (existingMember != null)
                throw new ArgumentException(
                    "This user is already a member of the project.");

            var member = new ProjectMember
            {
                ProjectId = request.ProjectId,
                UserId = user.Id,
                Role = request.Role,
                CanView = request.CanView,
                CanEdit = request.CanEdit,
                CanDelete = request.CanDelete,
                JoinedAt = DateTime.UtcNow
            };

            await _memberRepository.AddAsync(member);
            await _memberRepository.SaveChangesAsync();

            return MapToResponseDto(member, user);
        }

        public async Task<List<ProjectMemberResponseDto>>
            GetProjectMembersAsync(Guid projectId, string currentUserId)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            if (project.CreatedById != currentUserId)
            {
                var currentMember =
                    await _memberRepository.GetByProjectAndUserAsync(
                        projectId,
                        currentUserId);

                if (currentMember == null || !currentMember.CanView)
                    throw new UnauthorizedAccessException(
                        "You do not have permission to view this team.");
            }

            var members =
                await _memberRepository.GetByProjectIdAsync(projectId);

            return members
                .Select(member =>
                    MapToResponseDto(member, member.User))
                .ToList();
        }

        public async Task<bool> UpdateMemberPermissionsAsync(
            Guid memberId,
            bool canView,
            bool canEdit,
            bool canDelete,
            string currentUserId)
        {
            var member = await _memberRepository.GetByIdAsync(memberId);

            if (member == null)
                return false;

            var project = await _projectRepository.GetByIdAsync(
                member.ProjectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            if (project.CreatedById != currentUserId)
                throw new UnauthorizedAccessException(
                    "Only the project owner can update permissions.");

            if (canEdit && !canView)
                throw new ArgumentException(
                    "View permission is required before edit permission.");

            if (canDelete && !canEdit)
                throw new ArgumentException(
                    "Edit permission is required before delete permission.");

            member.CanView = canView;
            member.CanEdit = canEdit;
            member.CanDelete = canDelete;

            _memberRepository.Update(member);
            await _memberRepository.SaveChangesAsync();

            return true;
        }

        public async Task<bool> RemoveMemberAsync(
            Guid memberId,
            string currentUserId)
        {
            var member = await _memberRepository.GetByIdAsync(memberId);

            if (member == null)
                return false;

            var project = await _projectRepository.GetByIdAsync(
                member.ProjectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            if (project.CreatedById != currentUserId)
                throw new UnauthorizedAccessException(
                    "Only the project owner can remove members.");

            _memberRepository.Delete(member);
            await _memberRepository.SaveChangesAsync();

            return true;
        }

        private static ProjectMemberResponseDto MapToResponseDto(
            ProjectMember member,
            ApplicationUser? user)
        {
            return new ProjectMemberResponseDto
            {
                Id = member.Id,
                ProjectId = member.ProjectId,
                UserId = member.UserId,
                FullName = user?.FullName ?? string.Empty,
                Email = user?.Email ?? string.Empty,
                Role = member.Role,
                CanView = member.CanView,
                CanEdit = member.CanEdit,
                CanDelete = member.CanDelete,
                JoinedAt = member.JoinedAt
            };
        }
    }
}
