
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class UpdateProjectRequestDto
    {
        [Required]
        [StringLength(150)]
        public string ProjectName { get; set; } = string.Empty;

        [StringLength(1000)]
        public string? Description { get; set; }

        [Required]
        [StringLength(150)]
        public string ClientName { get; set; } = string.Empty;

        [Required]
        [StringLength(250)]
        public string Location { get; set; } = string.Empty;

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime ExpectedEndDate { get; set; }

        [Range(0.01, 9999999999999999)]
        public decimal EstimatedBudget { get; set; }

        [Required]
        [RegularExpression("^(Planning|Active|OnHold|Completed|Cancelled)$")]
        public string Status { get; set; } = "Planning";
    }
}
