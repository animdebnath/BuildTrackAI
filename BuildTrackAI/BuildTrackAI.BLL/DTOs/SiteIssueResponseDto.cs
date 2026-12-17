
namespace BuildTrackAI.BLL.DTOs
{
    public class SiteIssueResponseDto
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public string ProjectName { get; set; } = string.Empty;
        public Guid SiteId { get; set; }
        public string SiteName { get; set; } = string.Empty;

        public string IssueTitle { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;

        public string ReportedById { get; set; } = string.Empty;
        public string ReportedByName { get; set; } = string.Empty;

        public string? AssignedToId { get; set; }
        public string? AssignedToName { get; set; }

        public DateTime ReportedAt { get; set; }
        public DateTime? ResolvedAt { get; set; }
        public string? ResolutionNotes { get; set; }
    }
}
