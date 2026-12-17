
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
    public class DailyProgressReportController : ControllerBase
    {
        private readonly IDailyProgressReportService _reportService;

        public DailyProgressReportController(
            IDailyProgressReportService reportService)
        {
            _reportService = reportService;
        }

        private string CurrentUserId =>
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new UnauthorizedAccessException("User ID not found.");

        // CREATE DAILY PROGRESS REPORT
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromBody] CreateDailyProgressReportDto request)
        {
            try
            {
                var result = await _reportService.CreateAsync(
                    request, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Daily progress report created successfully.",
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

        // GET REPORTS BY PROJECT ID
        [HttpGet("project/{projectId:guid}")]
        public async Task<IActionResult> GetByProject(Guid projectId)
        {
            try
            {
                var result = await _reportService.GetByProjectAsync(
                    projectId, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Daily progress reports retrieved successfully.",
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

        // GET REPORT BY ID
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            try
            {
                var result = await _reportService.GetByIdAsync(
                    id, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Daily progress report retrieved successfully.",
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

        // UPDATE DAILY PROGRESS REPORT
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(
            Guid id,
            [FromBody] UpdateDailyProgressReportDto request)
        {
            try
            {
                var result = await _reportService.UpdateAsync(
                    id, request, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Daily progress report updated successfully.",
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

        // DELETE DAILY PROGRESS REPORT
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            try
            {
                await _reportService.DeleteAsync(id, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Daily progress report deleted successfully."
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
    }
}
