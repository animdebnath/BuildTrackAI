
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BuildTrackAI.API.Controllers
{
    [ApiController]
    [Route("api/project-tasks")]
    [Authorize]
    public class ProjectTaskController : ControllerBase
    {
        private readonly IProjectTaskService _projectTaskService;

        public ProjectTaskController(
            IProjectTaskService projectTaskService)
        {
            _projectTaskService = projectTaskService;
        }

        private string CurrentUserId =>
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new UnauthorizedAccessException("User ID not found.");

        [HttpPost]
        public async Task<IActionResult> CreateTask(
            [FromBody] CreateProjectTaskRequestDto request)
        {
            try
            {
                var result = await _projectTaskService.CreateTaskAsync(
                    request, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Task created successfully.",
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
        public async Task<IActionResult> GetTasksByProject(
            Guid projectId)
        {
            try
            {
                var result = await _projectTaskService.GetTasksByProjectIdAsync(
                    projectId, CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Project tasks retrieved successfully.",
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
        public async Task<IActionResult> GetTaskById(Guid id)
        {
            try
            {
                var result = await _projectTaskService.GetTaskByIdAsync(
                    id, CurrentUserId);

                if (result == null)
                    return NotFound(new { success = false, message = "Task not found." });

                return Ok(new
                {
                    success = true,
                    message = "Task retrieved successfully.",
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
        public async Task<IActionResult> UpdateTask(
            Guid id,
            [FromBody] UpdateProjectTaskRequestDto request)
        {
            try
            {
                var result = await _projectTaskService.UpdateTaskAsync(
                    id, request, CurrentUserId);

                if (!result)
                    return NotFound(new { success = false, message = "Task not found." });

                return Ok(new
                {
                    success = true,
                    message = "Task updated successfully."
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

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteTask(Guid id)
        {
            try
            {
                var result = await _projectTaskService.DeleteTaskAsync(
                    id, CurrentUserId);

                if (!result)
                    return NotFound(new { success = false, message = "Task not found." });

                return Ok(new
                {
                    success = true,
                    message = "Task deleted successfully."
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
    }
}
