
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class CreateProjectExpenseDto
    {
        [Required]
        public Guid ProjectId { get; set; }

        [Required]
        [MaxLength(150)]
        public string ExpenseTitle { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string ExpenseCategory { get; set; } = string.Empty;

        [Required]
        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        [Range(0.01, 9999999999999999)]
        public decimal Amount { get; set; }

        [Required]
        public DateTime ExpenseDate { get; set; }

        [MaxLength(150)]
        public string? VendorName { get; set; }

        [MaxLength(100)]
        public string? PaymentMethod { get; set; }

        [MaxLength(500)]
        public string? ReceiptUrl { get; set; }

        [MaxLength(2000)]
        public string? Notes { get; set; }
    }
}
