using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.BLL.Services
{
    public class ProfileService : IProfileService
    {
        private readonly UserManager<ApplicationUser> _userManager;

        public ProfileService(UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
        }

        public async Task<ProfileResponseDto?> GetProfileAsync(string userId)
        {
            var user = await _userManager.FindByIdAsync(userId);

            if (user == null)
                return null;

            return MapProfile(user);
        }

        public async Task<ProfileResponseDto?> UpdateProfileAsync(
            string userId,
            UpdateProfileRequestDto request)
        {
            var user = await _userManager.FindByIdAsync(userId);

            if (user == null)
                return null;

            user.FullName = request.FullName.Trim();
            user.PhoneNumber = request.PhoneNumber?.Trim();
            user.Position = request.Position?.Trim();
            user.Location = request.Location?.Trim();
            user.ProfileImageUrl = request.ProfileImageUrl;

            var result = await _userManager.UpdateAsync(user);

            if (!result.Succeeded)
            {
                throw new InvalidOperationException(
                    string.Join("; ", result.Errors.Select(e => e.Description))
                );
            }

            return MapProfile(user);
        }

        private static ProfileResponseDto MapProfile(ApplicationUser user)
        {
            return new ProfileResponseDto
            {
                UserId = user.Id,
                FullName = user.FullName,
                Email = user.Email ?? string.Empty,
                PhoneNumber = user.PhoneNumber,
                Position = user.Position,
                Location = user.Location,
                ProfileImageUrl = user.ProfileImageUrl
            };
        }
    }
}