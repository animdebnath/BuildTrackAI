
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class UpdateDailyProgressReportDto
    {
        [Required]
        [MaxLength(1000)]
        public string WorkDescription { get; set; } = string.Empty;

        [Required]
        public DateTime WorkDate { get; set; }

        [Range(0, 100)]
        public decimal CompletionPercentage { get; set; }

        [Range(0, 10000)]
        public int NumberOfWorkers { get; set; }

        [MaxLength(100)]
        public string? WeatherCondition { get; set; }

        [MaxLength(2000)]
        public string? Challenges { get; set; }

        [MaxLength(2000)]
        public string? AdditionalNotes { get; set; }
    }
}
