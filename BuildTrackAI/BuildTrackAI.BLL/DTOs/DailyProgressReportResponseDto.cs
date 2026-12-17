
namespace BuildTrackAI.BLL.DTOs
{
    public class DailyProgressReportResponseDto
    {
        public Guid Id { get; set; }

        public Guid ProjectId { get; set; }
        public string ProjectName { get; set; } = string.Empty;

        public Guid SiteId { get; set; }
        public string SiteName { get; set; } = string.Empty;

        public string SubmittedById { get; set; } = string.Empty;
        public string SubmittedByName { get; set; } = string.Empty;

        public string WorkDescription { get; set; } = string.Empty;

        public DateTime WorkDate { get; set; }

        public decimal CompletionPercentage { get; set; }

        public int NumberOfWorkers { get; set; }

        public string? WeatherCondition { get; set; }

        public string? Challenges { get; set; }

        public string? AdditionalNotes { get; set; }

        public DateTime SubmittedAt { get; set; }
    }
}
