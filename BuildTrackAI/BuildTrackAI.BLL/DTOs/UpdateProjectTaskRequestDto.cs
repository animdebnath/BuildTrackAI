
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class UpdateProjectTaskRequestDto
    {
        [Required]
        [StringLength(200)]
        public string TaskName { get; set; } = string.Empty;

        [StringLength(1000)]
        public string? Description { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime DueDate { get; set; }

        [Required]
        [RegularExpression("^(Low|Medium|High|Critical)$")]
        public string Priority { get; set; } = "Medium";

        [Required]
        [RegularExpression("^(Pending|InProgress|Completed|OnHold|Cancelled)$")]
        public string Status { get; set; } = "Pending";

        [Range(0, 100)]
        public int ProgressPercentage { get; set; }

        public string? AssignedToId { get; set; }
    }
}
