
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs.Inventory
{
    public class StockRequestDto
    {
        [Required]
        public Guid InventoryItemId { get; set; }

        [Range(typeof(decimal), "0.01", "999999999")]
        public decimal Quantity { get; set; }

        [MaxLength(500)]
        public string? Notes { get; set; }
    }
}
