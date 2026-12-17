
using BuildTrackAI.DAL.Models;
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.DAL.Entities
{
    public class DailyProgressReport
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        // Project Relationship
        public Guid ProjectId { get; set; }
        public Project Project { get; set; } = null!;

        // Site Relationship
        public Guid SiteId { get; set; }
        public Site Site { get; set; } = null!;

        // User Relationship
        // ApplicationUser.Id is string, not Guid
        [Required]
        public string SubmittedById { get; set; } = string.Empty;

        public ApplicationUser SubmittedBy { get; set; } = null!;

        // Work Information
        [Required]
        [MaxLength(1000)]
        public string WorkDescription { get; set; } = string.Empty;

        public DateTime WorkDate { get; set; }

        public decimal CompletionPercentage { get; set; }

        public int NumberOfWorkers { get; set; }

        [MaxLength(100)]
        public string? WeatherCondition { get; set; }

        [MaxLength(2000)]
        public string? Challenges { get; set; }

        [MaxLength(2000)]
        public string? AdditionalNotes { get; set; }

        // Submission Information
        public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    }
}
