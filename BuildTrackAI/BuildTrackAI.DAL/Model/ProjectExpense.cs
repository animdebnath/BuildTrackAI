
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BuildTrackAI.DAL.Models
{
    public class ProjectExpense
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        public Guid ProjectId { get; set; }

        [ForeignKey(nameof(ProjectId))]
        public Project? Project { get; set; }

        [Required]
        [StringLength(150)]
        public string ExpenseTitle { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string ExpenseCategory { get; set; } = string.Empty;

        [Required]
        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        [Column(TypeName = "decimal(18,2)")]
        public decimal Amount { get; set; }

        [Required]
        public DateTime ExpenseDate { get; set; }

        [StringLength(150)]
        public string? VendorName { get; set; }

        [StringLength(100)]
        public string? PaymentMethod { get; set; }

        [StringLength(500)]
        public string? ReceiptUrl { get; set; }

        [StringLength(2000)]
        public string? Notes { get; set; }

        [Required]
        public string RecordedById { get; set; } = string.Empty;

        [ForeignKey(nameof(RecordedById))]
        public ApplicationUser? RecordedBy { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }
    }
}
