using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BuildTrackAI.API.Controllers
{
    [ApiController]
    [Route("api/profile")]
    [Authorize]
    public class ProfileController : ControllerBase
    {
        private readonly IProfileService _profileService;

        public ProfileController(IProfileService profileService)
        {
            _profileService = profileService;
        }

        [HttpGet]
        public async Task<IActionResult> GetProfile()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var profile = await _profileService.GetProfileAsync(userId);

            if (profile == null)
                return NotFound(new { success = false, message = "Profile not found." });

            return Ok(new
            {
                success = true,
                message = "Profile loaded successfully.",
                data = profile
            });
        }

        [HttpPut]
        public async Task<IActionResult> UpdateProfile(
            [FromBody] UpdateProfileRequestDto request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            try
            {
                var profile = await _profileService.UpdateProfileAsync(userId, request);

                if (profile == null)
                    return NotFound(new { success = false, message = "Profile not found." });

                return Ok(new
                {
                    success = true,
                    message = "Profile updated successfully.",
                    data = profile
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
        }
    }
}