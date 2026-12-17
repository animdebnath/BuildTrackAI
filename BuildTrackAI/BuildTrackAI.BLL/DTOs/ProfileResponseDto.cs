namespace BuildTrackAI.BLL.DTOs
{
    public class ProfileResponseDto
    {
        public string UserId { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public string? Position { get; set; }
        public string? Location { get; set; }
        public string? ProfileImageUrl { get; set; }
    }
}