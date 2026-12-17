
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class CreateSiteIssueDto
    {
        [Required]
        public Guid ProjectId { get; set; }

        [Required]
        public Guid SiteId { get; set; }

        [Required]
        [MaxLength(200)]
        public string IssueTitle { get; set; } = string.Empty;

        [Required]
        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Priority { get; set; } = "Medium";

        public string? AssignedToId { get; set; }
    }
}
