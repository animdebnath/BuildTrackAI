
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
    public class ProjectController : ControllerBase
    {
        private readonly IProjectService _projectService;

        public ProjectController(IProjectService projectService)
        {
            _projectService = projectService;
        }

        [HttpPost]
        public async Task<IActionResult> CreateProject(
            [FromBody] CreateProjectRequestDto request)
        {
            var userId = User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized(new
                {
                    success = false,
                    message = "User identity not found."
                });
            }

            try
            {
                var result = await _projectService.CreateProjectAsync(
                    request,
                    userId
                );

                return CreatedAtAction(
                    nameof(GetProjectById),
                    new { id = result.Id },
                    new
                    {
                        success = true,
                        message = "Project created successfully.",
                        data = result
                    }
                );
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

        [HttpGet]
        public async Task<IActionResult> GetAllProjects()
        {
            var result = await _projectService.GetAllProjectsAsync();

            return Ok(new
            {
                success = true,
                data = result
            });
        }

        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetProjectById(Guid id)
        {
            var result = await _projectService.GetProjectByIdAsync(id);

            if (result == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Project not found."
                });
            }

            return Ok(new
            {
                success = true,
                data = result
            });
        }

        [HttpPut("{id:guid}")]
        public async Task<IActionResult> UpdateProject(
            Guid id,
            [FromBody] UpdateProjectRequestDto request)
        {
            try
            {
                var result = await _projectService.UpdateProjectAsync(
                    id,
                    request
                );

                if (!result)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Project not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Project updated successfully."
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

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteProject(Guid id)
        {
            var result = await _projectService.DeleteProjectAsync(id);

            if (!result)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Project not found."
                });
            }

            return Ok(new
            {
                success = true,
                message = "Project deleted successfully."
            });
        }

        [HttpPost("{id:guid}/image")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(5 * 1024 * 1024)]
        public async Task<IActionResult> UploadProjectImage(
            Guid id,
            IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Please select an image."
                });
            }

            if (file.Length > 5 * 1024 * 1024)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Image size cannot exceed 5 MB."
                });
            }

            var allowedExtensions = new[]
            {
        ".jpg", ".jpeg", ".png", ".webp"
    };

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

            if (!allowedExtensions.Contains(extension))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Only JPG, JPEG, PNG and WEBP images are allowed."
                });
            }

            var project = await _projectService.GetProjectByIdAsync(id);

            if (project == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Project not found."
                });
            }

            var uploadsFolder = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot",
                "uploads",
                "projects"
            );

            Directory.CreateDirectory(uploadsFolder);

            var fileName = $"{Guid.NewGuid()}{extension}";
            var filePath = Path.Combine(uploadsFolder, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var imageUrl = $"/uploads/projects/{fileName}";

            await _projectService.UpdateProjectImageAsync(id, imageUrl);

            return Ok(new
            {
                success = true,
                message = "Project image uploaded successfully.",
                data = new
                {
                    projectId = id,
                    imageUrl
                }
            });
        }

    }
}
