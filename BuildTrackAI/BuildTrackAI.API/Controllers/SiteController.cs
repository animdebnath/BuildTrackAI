
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BuildTrackAI.API.Controllers
{
    [ApiController]
    [Route("api/sites")]
    [Authorize]
    public class SiteController : ControllerBase
    {
        private readonly ISiteService _siteService;

        public SiteController(ISiteService siteService)
        {
            _siteService = siteService;
        }

        private string CurrentUserId =>
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new UnauthorizedAccessException("User ID not found.");

        [HttpPost]
        public async Task<IActionResult> CreateSite(
            [FromBody] CreateSiteRequestDto request)
        {
            try
            {
                var result = await _siteService.CreateSiteAsync(
                    request, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Site created successfully.",
                    data = result
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { success = false, message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { success = false, message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
        }

        [HttpGet("project/{projectId:guid}")]
        public async Task<IActionResult> GetSitesByProject(Guid projectId)
        {
            try
            {
                var result = await _siteService.GetSitesByProjectIdAsync(
                    projectId, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Sites retrieved successfully.",
                    data = result
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { success = false, message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { success = false, message = ex.Message });
            }
        }

        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetSiteById(Guid id)
        {
            try
            {
                var result = await _siteService.GetSiteByIdAsync(
                    id, CurrentUserId);

                if (result == null)
                    return NotFound(new { success = false, message = "Site not found." });

                return Ok(new
                {
                    success = true,
                    message = "Site retrieved successfully.",
                    data = result
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { success = false, message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { success = false, message = ex.Message });
            }
        }

        [HttpPut("{id:guid}")]
        public async Task<IActionResult> UpdateSite(
            Guid id,
            [FromBody] UpdateSiteRequestDto request)
        {
            try
            {
                var result = await _siteService.UpdateSiteAsync(
                    id, request, CurrentUserId);

                if (!result)
                    return NotFound(new { success = false, message = "Site not found." });

                return Ok(new
                {
                    success = true,
                    message = "Site updated successfully."
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { success = false, message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
        }

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteSite(Guid id)
        {
            try
            {
                var result = await _siteService.DeleteSiteAsync(
                    id, CurrentUserId);

                if (!result)
                    return NotFound(new { success = false, message = "Site not found." });

                return Ok(new
                {
                    success = true,
                    message = "Site deleted successfully."
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { success = false, message = ex.Message });
            }
        }
    }
}
