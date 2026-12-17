
namespace BuildTrackAI.BLL.DTOs
{
    public class ProjectExpenseResponseDto
    {
        public Guid Id { get; set; }

        public Guid ProjectId { get; set; }

        public string ProjectName { get; set; } = string.Empty;

        public string ExpenseTitle { get; set; } = string.Empty;

        public string ExpenseCategory { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public decimal Amount { get; set; }

        public DateTime ExpenseDate { get; set; }

        public string? VendorName { get; set; }

        public string? PaymentMethod { get; set; }

        public string? ReceiptUrl { get; set; }

        public string? Notes { get; set; }

        public string RecordedById { get; set; } = string.Empty;

        public string RecordedByName { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }
    }
}
