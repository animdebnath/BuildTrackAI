
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class CreateProjectTaskRequestDto
    {
        [Required]
        public Guid ProjectId { get; set; }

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

        public string? AssignedToId { get; set; }
    }
}
