namespace BuildTrackAI.BLL.DTOs
{
    public class MaterialResponseDto
    {
        public Guid Id { get; set; }

        public Guid ProjectId { get; set; }

        public string ProjectName { get; set; } = string.Empty;

        public string MaterialName { get; set; } = string.Empty;

        public string Category { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public decimal AvailableQuantity { get; set; }

        public decimal MinimumStockLevel { get; set; }

        public decimal UnitPrice { get; set; }

        public decimal TotalStockValue { get; set; }

        public string? SupplierName { get; set; }

        public string Status { get; set; } = string.Empty;

        public string CreatedById { get; set; } = string.Empty;

        public string CreatedByName { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }
    }
}