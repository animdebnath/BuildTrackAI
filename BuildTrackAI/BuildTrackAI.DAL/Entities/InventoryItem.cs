
using System.ComponentModel.DataAnnotations;
using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Entities
{
    public class InventoryItem
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        // Material Relationship
        public Guid MaterialId { get; set; }
        public Material Material { get; set; } = null!;

        // Warehouse Relationship
        public Guid? WarehouseId { get; set; }
        public Warehouse? Warehouse { get; set; }

        // Inventory Information
        [Required]
        [MaxLength(50)]
        public string SKU { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Unit { get; set; } = string.Empty;

        public decimal Quantity { get; set; }

        public decimal MinimumStockLevel { get; set; }

        public decimal UnitPrice { get; set; }

        // Timestamps
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
