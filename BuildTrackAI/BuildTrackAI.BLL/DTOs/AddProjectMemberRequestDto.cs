
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class AddProjectMemberRequestDto
    {
        [Required]
        public Guid ProjectId { get; set; }

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [StringLength(30)]
        public string Role { get; set; } = "Member";

        public bool CanView { get; set; } = true;

        public bool CanEdit { get; set; } = false;

        public bool CanDelete { get; set; } = false;
    }
}
