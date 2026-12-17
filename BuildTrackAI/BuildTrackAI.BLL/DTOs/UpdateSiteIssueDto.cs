
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class UpdateSiteIssueDto
    {
        [Required]
        [MaxLength(200)]
        public string IssueTitle { get; set; } = string.Empty;

        [Required]
        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Priority { get; set; } = "Medium";

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "Open";

        public string? AssignedToId { get; set; }

        [MaxLength(2000)]
        public string? ResolutionNotes { get; set; }
    }
}
