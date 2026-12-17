
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BuildTrackAI.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class MaterialRequestController : ControllerBase
    {
        private readonly IMaterialRequestService _materialRequestService;

        public MaterialRequestController(
            IMaterialRequestService materialRequestService)
        {
            _materialRequestService = materialRequestService;
        }

        private string CurrentUserId =>
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new UnauthorizedAccessException("User ID not found.");

        // CREATE MATERIAL REQUEST
        [HttpPost]
        public async Task<IActionResult> CreateRequest(
            [FromBody] CreateMaterialRequestDto request)
        {
            try
            {
                var result = await _materialRequestService.CreateRequestAsync(
                    request, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Material request created successfully.",
                    data = result
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // GET REQUESTS BY PROJECT ID
        [HttpGet("project/{projectId:guid}")]
        public async Task<IActionResult> GetRequestsByProject(Guid projectId)
        {
            try
            {
                var result =
                    await _materialRequestService.GetRequestsByProjectIdAsync(
                        projectId, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Material requests retrieved successfully.",
                    data = result
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // GET REQUEST BY ID
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetRequestById(Guid id)
        {
            try
            {
                var result =
                    await _materialRequestService.GetRequestByIdAsync(
                        id, CurrentUserId);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Material request not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Material request retrieved successfully.",
                    data = result
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // APPROVE OR REJECT MATERIAL REQUEST
        [HttpPut("{id:guid}/review")]
        public async Task<IActionResult> ReviewRequest(
            Guid id,
            [FromBody] ReviewMaterialRequestDto request)
        {
            try
            {
                var result =
                    await _materialRequestService.ReviewRequestAsync(
                        id, request, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Material request reviewed successfully.",
                    data = result
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }
}
