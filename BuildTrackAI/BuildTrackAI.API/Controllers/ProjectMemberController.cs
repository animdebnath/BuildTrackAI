
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BuildTrackAI.API.Controllers
{
    [ApiController]
    [Route("api/project-members")]
    [Authorize]
    public class ProjectMemberController : ControllerBase
    {
        private readonly IProjectMemberService _memberService;

        public ProjectMemberController(
            IProjectMemberService memberService)
        {
            _memberService = memberService;
        }

        private string CurrentUserId =>
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new UnauthorizedAccessException("User ID not found.");

        [HttpPost]
        public async Task<IActionResult> AddMember(
            [FromBody] AddProjectMemberRequestDto request)
        {
            try
            {
                var result = await _memberService.AddMemberAsync(
                    request,
                    CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Project member added successfully.",
                    data = result
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { success = false, message = ex.Message });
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
                return BadRequest(new { success = false, message = ex.Message });
            }
        }

        [HttpGet("{projectId:guid}")]
        public async Task<IActionResult> GetProjectMembers(Guid projectId)
        {
            try
            {
                var result = await _memberService.GetProjectMembersAsync(
                    projectId,
                    CurrentUserId);

                return Ok(new
                {
                    success = true,
                    message = "Project members retrieved successfully.",
                    data = result
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { success = false, message = ex.Message });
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

        [HttpPut("{memberId:guid}/permissions")]
        public async Task<IActionResult> UpdatePermissions(
            Guid memberId,
            [FromBody] UpdateMemberPermissionsRequestDto request)
        {
            try
            {
                var result = await _memberService.UpdateMemberPermissionsAsync(
                    memberId,
                    request.CanView,
                    request.CanEdit,
                    request.CanDelete,
                    CurrentUserId);

                if (!result)
                    return NotFound(new
                    {
                        success = false,
                        message = "Project member not found."
                    });

                return Ok(new
                {
                    success = true,
                    message = "Member permissions updated successfully."
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { success = false, message = ex.Message });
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
                return BadRequest(new { success = false, message = ex.Message });
            }
        }

        [HttpDelete("{memberId:guid}")]
        public async Task<IActionResult> RemoveMember(Guid memberId)
        {
            try
            {
                var result = await _memberService.RemoveMemberAsync(
                    memberId,
                    CurrentUserId);

                if (!result)
                    return NotFound(new
                    {
                        success = false,
                        message = "Project member not found."
                    });

                return Ok(new
                {
                    success = true,
                    message = "Project member removed successfully."
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { success = false, message = ex.Message });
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
