using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class UpdateSiteRequestDto
    {
        [Required]
        [StringLength(150)]
        public string SiteName { get; set; } = string.Empty;

        [Required]
        [StringLength(500)]
        public string Location { get; set; } = string.Empty;

        [StringLength(1000)]
        public string? Description { get; set; }

        public string? SiteManagerId { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime ExpectedEndDate { get; set; }

        [Required]
        [RegularExpression("^(Planning|Active|OnHold|Completed|Cancelled)$")]
        public string Status { get; set; } = "Planning";
    }
}