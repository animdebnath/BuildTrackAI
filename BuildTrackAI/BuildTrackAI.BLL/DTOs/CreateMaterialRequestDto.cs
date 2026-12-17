using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class CreateMaterialRequestDto
    {
        [Required]
        public Guid MaterialId { get; set; }

        [Range(0.01, double.MaxValue)]
        public decimal RequestedQuantity { get; set; }

        [StringLength(500)]
        public string? Reason { get; set; }
    }
}