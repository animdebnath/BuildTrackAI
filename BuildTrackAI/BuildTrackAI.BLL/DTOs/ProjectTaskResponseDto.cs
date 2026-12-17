
namespace BuildTrackAI.BLL.DTOs
{
    public class ProjectTaskResponseDto
    {
        public Guid Id { get; set; }

        public Guid ProjectId { get; set; }
        public string ProjectName { get; set; } = string.Empty;

        public string TaskName { get; set; } = string.Empty;
        public string? Description { get; set; }

        public DateTime StartDate { get; set; }
        public DateTime DueDate { get; set; }
        public DateTime? CompletedAt { get; set; }

        public string Priority { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;

        public int ProgressPercentage { get; set; }

        public string? AssignedToId { get; set; }
        public string? AssignedToName { get; set; }

        public string CreatedById { get; set; } = string.Empty;
        public string CreatedByName { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}

