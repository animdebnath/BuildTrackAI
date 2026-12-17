namespace BuildTrackAI.BLL.DTOs
{
    public class SiteResponseDto
    {
        public Guid Id { get; set; }

        public Guid ProjectId { get; set; }

        public string ProjectName { get; set; } = string.Empty;

        public string SiteName { get; set; } = string.Empty;

        public string Location { get; set; } = string.Empty;

        public string? Description { get; set; }

        public string? SiteManagerId { get; set; }

        public string? SiteManagerName { get; set; }

        public DateTime StartDate { get; set; }

        public DateTime ExpectedEndDate { get; set; }

        public string Status { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }
    }
}