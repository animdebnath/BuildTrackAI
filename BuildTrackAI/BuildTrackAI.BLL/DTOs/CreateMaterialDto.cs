using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class CreateMaterialDto
    {
        [Required]
        public Guid ProjectId { get; set; }

        [Required]
        [StringLength(150)]
        public string MaterialName { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string Category { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string Unit { get; set; } = string.Empty;

        [Range(0, double.MaxValue)]
        public decimal AvailableQuantity { get; set; }

        [Range(0, double.MaxValue)]
        public decimal MinimumStockLevel { get; set; }

        [Range(0, double.MaxValue)]
        public decimal UnitPrice { get; set; }

        [StringLength(100)]
        public string? SupplierName { get; set; }
    }
}