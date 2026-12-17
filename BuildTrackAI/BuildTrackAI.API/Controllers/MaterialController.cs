using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BuildTrackAI.API.Controllers
{
    [ApiController]
    [Route("api/materials")]
    [Authorize]
    public class MaterialController : ControllerBase
    {
        private readonly IMaterialService _materialService;

        public MaterialController(IMaterialService materialService)
        {
            _materialService = materialService;
        }

        private string CurrentUserId =>
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new UnauthorizedAccessException("User ID not found.");

        [HttpPost]
        public async Task<IActionResult> CreateMaterial(
            CreateMaterialDto request)
        {
            try
            {
                var result = await _materialService.CreateMaterialAsync(
                    request, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Material created successfully.",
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
        public async Task<IActionResult> GetMaterialsByProject(Guid projectId)
        {
            try
            {
                var result = await _materialService.GetMaterialsByProjectIdAsync(
                    projectId, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Materials retrieved successfully.",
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
        public async Task<IActionResult> GetMaterialById(Guid id)
        {
            try
            {
                var result = await _materialService.GetMaterialByIdAsync(
                    id, CurrentUserId);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Material not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Material retrieved successfully.",
                    data = result
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { success = false, message = ex.Message });
            }
        }

        [HttpPut("{id:guid}")]
        public async Task<IActionResult> UpdateMaterial(
            Guid id,
            [FromBody] UpdateMaterialRequestDto request)
        {
            try
            {
                var result = await _materialService.UpdateMaterialAsync(
                    id, request, CurrentUserId);

                if (!result)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Material not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Material updated successfully."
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
        public async Task<IActionResult> DeleteMaterial(Guid id)
        {
            try
            {
                var result = await _materialService.DeleteMaterialAsync(
                    id, CurrentUserId);

                if (!result)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Material not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Material deleted successfully."
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { success = false, message = ex.Message });
            }
        }
    }
}