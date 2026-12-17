namespace BuildTrackAI.BLL.DTOs
{
    public class MaterialRequestResponseDto
    {
        public Guid Id { get; set; }

        public Guid ProjectId { get; set; }
        public string ProjectName { get; set; } = string.Empty;

        public Guid MaterialId { get; set; }
        public string MaterialName { get; set; } = string.Empty;

        public string RequestedById { get; set; } = string.Empty;
        public string RequestedByName { get; set; } = string.Empty;

        public decimal RequestedQuantity { get; set; }

        public string? Reason { get; set; }

        public string Status { get; set; } = string.Empty;

        public string? ReviewedById { get; set; }
        public string? ReviewedByName { get; set; }

        public string? ReviewRemarks { get; set; }

        public DateTime RequestedAt { get; set; }
        public DateTime? ReviewedAt { get; set; }
    }
}