using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.BLL.DTOs
{
    public class UpdateProfileRequestDto
    {
        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Phone]
        [StringLength(20)]
        public string? PhoneNumber { get; set; }

        [StringLength(100)]
        public string? Position { get; set; }

        [StringLength(150)]
        public string? Location { get; set; }

        public string? ProfileImageUrl { get; set; }
    }
}