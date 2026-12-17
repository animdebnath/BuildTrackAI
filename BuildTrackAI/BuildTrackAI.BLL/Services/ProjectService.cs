
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using BuildTrackAI.DAL.Repositories;

namespace BuildTrackAI.BLL.Services
{
    public class ProjectService : IProjectService
    {
        private readonly IProjectRepository _projectRepository;

        public ProjectService(IProjectRepository projectRepository)
        {
            _projectRepository = projectRepository;
        }

        public async Task<ProjectResponseDto> CreateProjectAsync(
            CreateProjectRequestDto request,
            string userId)
        {
            if (request.ExpectedEndDate < request.StartDate)
            {
                throw new ArgumentException(
                    "Expected end date cannot be before start date."
                );
            }

            if (request.EstimatedBudget <= 0)
            {
                throw new ArgumentException(
                    "Estimated budget must be greater than zero."
                );
            }

            var project = new Project
            {
                ProjectName = request.ProjectName,
                Description = request.Description,
                ClientName = request.ClientName,
                Location = request.Location,
                StartDate = request.StartDate,
                ExpectedEndDate = request.ExpectedEndDate,
                EstimatedBudget = request.EstimatedBudget,
                Status = "Planning",
                CreatedById = userId,
                CreatedAt = DateTime.UtcNow
            };

            await _projectRepository.AddAsync(project);
            await _projectRepository.SaveChangesAsync();

            var createdProject = await _projectRepository.GetByIdAsync(
                project.Id
            );

            return MapToResponseDto(createdProject ?? project);

        }

        public async Task<List<ProjectResponseDto>> GetAllProjectsAsync()
        {
            var projects = await _projectRepository.GetAllAsync();

            return projects.Select(MapToResponseDto).ToList();
        }

        public async Task<ProjectResponseDto?> GetProjectByIdAsync(Guid id)
        {
            var project = await _projectRepository.GetByIdAsync(id);

            return project == null
                ? null
                : MapToResponseDto(project);
        }

        public async Task<bool> UpdateProjectAsync(
            Guid id,
            UpdateProjectRequestDto request)
        {
            var project = await _projectRepository.GetByIdAsync(id);

            if (project == null)
            {
                return false;
            }

            if (request.ExpectedEndDate < request.StartDate)
            {
                throw new ArgumentException(
                    "Expected end date cannot be before start date."
                );
            }

            if (request.EstimatedBudget <= 0)
            {
                throw new ArgumentException(
                    "Estimated budget must be greater than zero."
                );
            }

            project.ProjectName = request.ProjectName;
            project.Description = request.Description;
            project.ClientName = request.ClientName;
            project.Location = request.Location;
            project.StartDate = request.StartDate;
            project.ExpectedEndDate = request.ExpectedEndDate;
            project.EstimatedBudget = request.EstimatedBudget;
            project.Status = request.Status;
            project.UpdatedAt = DateTime.UtcNow;

            _projectRepository.Update(project);
            await _projectRepository.SaveChangesAsync();

            return true;
        }


        public async Task<bool> UpdateProjectImageAsync(
            Guid id,
            string imageUrl)
        {
            var project = await _projectRepository.GetByIdAsync(id);

            if (project == null)
            {
                return false;
            }

            project.ImageUrl = imageUrl;
            project.UpdatedAt = DateTime.UtcNow;

            _projectRepository.Update(project);
            await _projectRepository.SaveChangesAsync();

            return true;
        }


        public async Task<bool> DeleteProjectAsync(Guid id)
        {
            var project = await _projectRepository.GetByIdAsync(id);

            if (project == null)
            {
                return false;
            }

            _projectRepository.Delete(project);
            await _projectRepository.SaveChangesAsync();

            return true;
        }

        private static ProjectResponseDto MapToResponseDto(Project project)
        {
            return new ProjectResponseDto
            {
                Id = project.Id,
                ProjectName = project.ProjectName,
                Description = project.Description,
                ClientName = project.ClientName,
                Location = project.Location,
                StartDate = project.StartDate,
                ExpectedEndDate = project.ExpectedEndDate,
                EstimatedBudget = project.EstimatedBudget,
                Status = project.Status,
                ImageUrl = project.ImageUrl,
                CreatedById = project.CreatedById,
                CreatedByName = project.CreatedBy?.FullName ?? string.Empty,
                CreatedAt = project.CreatedAt,
                UpdatedAt = project.UpdatedAt
            };
        }
    }
}
