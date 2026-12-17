
using System.ComponentModel.DataAnnotations;
using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Entities
{
    public class StockTransaction
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        public Guid InventoryItemId { get; set; }
        public InventoryItem InventoryItem { get; set; } = null!;

        public Guid? ProjectId { get; set; }
        public Project? Project { get; set; }

        // ASP.NET Identity User ID (string)
        public string? PerformedById { get; set; }
        public ApplicationUser? PerformedBy { get; set; }

        [Required]
        [MaxLength(30)]
        public string TransactionType { get; set; } = string.Empty;

        [Range(typeof(decimal), "0.01", "999999999")]
        public decimal Quantity { get; set; }

        public decimal PreviousQuantity { get; set; }

        public decimal NewQuantity { get; set; }

        [MaxLength(500)]
        public string? Notes { get; set; }

        public DateTime TransactionDate { get; set; } = DateTime.UtcNow;
    }
}
