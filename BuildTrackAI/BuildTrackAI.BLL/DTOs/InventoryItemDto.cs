
namespace BuildTrackAI.BLL.DTOs
{
    public class InventoryItemDto
    {
        public Guid Id { get; set; }

        public Guid MaterialId { get; set; }

        public string MaterialName { get; set; } = string.Empty;

        public Guid? WarehouseId { get; set; }

        public string? WarehouseName { get; set; }

        public string SKU { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public decimal Quantity { get; set; }

        public decimal MinimumStockLevel { get; set; }

        public decimal UnitPrice { get; set; }

        public decimal TotalValue => Quantity * UnitPrice;

        public bool IsLowStock => Quantity <= MinimumStockLevel;

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
