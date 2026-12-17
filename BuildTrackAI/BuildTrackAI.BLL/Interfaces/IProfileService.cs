using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface IProfileService
    {
        Task<ProfileResponseDto?> GetProfileAsync(string userId);

        Task<ProfileResponseDto?> UpdateProfileAsync(
            string userId,
            UpdateProfileRequestDto request
        );
    }
}