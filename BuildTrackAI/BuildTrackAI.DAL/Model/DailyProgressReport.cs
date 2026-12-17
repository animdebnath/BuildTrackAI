
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BuildTrackAI.DAL.Models
{
    public class DailyProgressReport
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

        // Link report to a specific task
        public Guid? TaskId { get; set; }

        [ForeignKey(nameof(TaskId))]
        public ProjectTask? Task { get; set; }

        [Required]
        public string SubmittedById { get; set; } = string.Empty;

        [ForeignKey(nameof(SubmittedById))]
        public ApplicationUser? SubmittedBy { get; set; }

        [Required]
        [StringLength(1000)]
        public string WorkDescription { get; set; } = string.Empty;

        public DateTime WorkDate { get; set; }

        [Column(TypeName = "decimal(5,2)")]
        [Range(typeof(decimal), "0", "100")]
        public decimal CompletionPercentage { get; set; }

        public int NumberOfWorkers { get; set; }

        [StringLength(100)]
        public string? WeatherCondition { get; set; }

        [StringLength(2000)]
        public string? Challenges { get; set; }

        [StringLength(2000)]
        public string? AdditionalNotes { get; set; }

        // Report approval workflow
        [Required]
        [StringLength(20)]
        public string ApprovalStatus { get; set; } = "Pending";

        public string? ReviewedById { get; set; }

        [ForeignKey(nameof(ReviewedById))]
        public ApplicationUser? ReviewedBy { get; set; }

        public DateTime? ReviewedAt { get; set; }

        [StringLength(1000)]
        public string? ReviewComments { get; set; }

        public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    }
}
