
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BuildTrackAI.DAL.Models
{
    public class SiteIssue
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        public Guid ProjectId { get; set; }

        [ForeignKey(nameof(ProjectId))]
        public Project? Project { get; set; }

        [Required]
        public Guid SiteId { get; set; }

        [ForeignKey(nameof(SiteId))]
        public Site? Site { get; set; }

        [Required]
        [StringLength(200)]
        public string IssueTitle { get; set; } = string.Empty;

        [Required]
        [StringLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string Priority { get; set; } = "Medium";

        [Required]
        [StringLength(50)]
        public string Status { get; set; } = "Open";

        [Required]
        public string ReportedById { get; set; } = string.Empty;

        [ForeignKey(nameof(ReportedById))]
        public ApplicationUser? ReportedBy { get; set; }

        public string? AssignedToId { get; set; }

        [ForeignKey(nameof(AssignedToId))]
        public ApplicationUser? AssignedTo { get; set; }

        public DateTime ReportedAt { get; set; } = DateTime.UtcNow;

        public DateTime? ResolvedAt { get; set; }

        [StringLength(2000)]
        public string? ResolutionNotes { get; set; }
    }
}
