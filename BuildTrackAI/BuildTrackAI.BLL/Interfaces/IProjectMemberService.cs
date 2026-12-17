
using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface IProjectMemberService
    {
        Task<ProjectMemberResponseDto> AddMemberAsync(
            AddProjectMemberRequestDto request,
            string currentUserId);

        Task<List<ProjectMemberResponseDto>> GetProjectMembersAsync(
            Guid projectId,
            string currentUserId);

        Task<bool> UpdateMemberPermissionsAsync(
            Guid memberId,
            bool canView,
            bool canEdit,
            bool canDelete,
            string currentUserId);

        Task<bool> RemoveMemberAsync(
            Guid memberId,
            string currentUserId);
    }
}
