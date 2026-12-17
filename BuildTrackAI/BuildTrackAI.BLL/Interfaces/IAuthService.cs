using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(
            RegisterRequestDto request
        );

        Task<AuthResponseDto> LoginAsync(
            LoginRequestDto request
        );
        Task<bool> ChangePasswordAsync(
            string userId,
            ChangePasswordRequestDto request
);
    }
}