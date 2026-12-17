
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.DAL.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string FullName { get; set; } = string.Empty;

        public string? ProfileImageUrl { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public string? Position { get; set; }
        public string? Location { get; set; }
    }
}
