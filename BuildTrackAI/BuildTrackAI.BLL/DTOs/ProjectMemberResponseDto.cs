
namespace BuildTrackAI.BLL.DTOs
{
    public class ProjectMemberResponseDto
    {
        public Guid Id { get; set; }

        public Guid ProjectId { get; set; }

        public string UserId { get; set; } = string.Empty;

        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string Role { get; set; } = string.Empty;

        public bool CanView { get; set; }

        public bool CanEdit { get; set; }

        public bool CanDelete { get; set; }

        public DateTime JoinedAt { get; set; }
    }
}
