
namespace BuildTrackAI.BLL.DTOs
{
    public class ProjectResponseDto
    {
        public Guid Id { get; set; }

        public string ProjectName { get; set; } = string.Empty;

        public string? Description { get; set; }

        public string ClientName { get; set; } = string.Empty;

        public string Location { get; set; } = string.Empty;

        public DateTime StartDate { get; set; }

        public DateTime ExpectedEndDate { get; set; }

        public decimal EstimatedBudget { get; set; }

        public string Status { get; set; } = string.Empty;

        public string? ImageUrl { get; set; }

        public string CreatedById { get; set; } = string.Empty;

        public string CreatedByName { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }
    }
}
