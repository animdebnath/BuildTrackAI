using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using BuildTrackAI.DAL.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.BLL.Services
{
    public class MaterialRequestService : IMaterialRequestService
    {
        private readonly IMaterialRequestRepository _requestRepository;
        private readonly IMaterialRepository _materialRepository;
        private readonly IProjectRepository _projectRepository;
        private readonly IProjectMemberRepository _projectMemberRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public MaterialRequestService(
            IMaterialRequestRepository requestRepository,
            IMaterialRepository materialRepository,
            IProjectRepository projectRepository,
            IProjectMemberRepository projectMemberRepository,
            UserManager<ApplicationUser> userManager)
        {
            _requestRepository = requestRepository;
            _materialRepository = materialRepository;
            _projectRepository = projectRepository;
            _projectMemberRepository = projectMemberRepository;
            _userManager = userManager;
        }

        public async Task<MaterialRequestResponseDto> CreateRequestAsync(
            CreateMaterialRequestDto request,
            string currentUserId)
        {
            var material = await _materialRepository.GetByIdAsync(
                request.MaterialId);

            if (material == null)
                throw new KeyNotFoundException("Material not found.");

            await CheckPermissionAsync(
                material.ProjectId, currentUserId, "edit");

            if (request.RequestedQuantity <= 0)
                throw new InvalidOperationException(
                    "Requested quantity must be greater than zero.");

            var project = await _projectRepository.GetByIdAsync(
                material.ProjectId);

            var requester = await _userManager.FindByIdAsync(currentUserId);

            var materialRequest = new MaterialRequest
            {
                ProjectId = material.ProjectId,
                Project = project,
                MaterialId = material.Id,
                Material = material,
                RequestedById = currentUserId,
                RequestedBy = requester,
                RequestedQuantity = request.RequestedQuantity,
                Reason = request.Reason,
                Status = "Pending",
                RequestedAt = DateTime.UtcNow
            };

            await _requestRepository.CreateAsync(materialRequest);

            return MapToResponseDto(materialRequest);
        }

        public async Task<List<MaterialRequestResponseDto>>
            GetRequestsByProjectIdAsync(
                Guid projectId,
                string currentUserId)
        {
            await CheckPermissionAsync(
                projectId, currentUserId, "view");

            var requests = await _requestRepository.GetByProjectIdAsync(
                projectId);

            return requests.Select(MapToResponseDto).ToList();
        }

        public async Task<MaterialRequestResponseDto?> GetRequestByIdAsync(
            Guid id,
            string currentUserId)
        {
            var request = await _requestRepository.GetByIdAsync(id);

            if (request == null)
                return null;

            await CheckPermissionAsync(
                request.ProjectId, currentUserId, "view");

            return MapToResponseDto(request);
        }

        public async Task<MaterialRequestResponseDto> ReviewRequestAsync(
            Guid id,
            ReviewMaterialRequestDto request,
            string currentUserId)
        {
            var materialRequest = await _requestRepository.GetByIdAsync(id);

            if (materialRequest == null)
                throw new KeyNotFoundException(
                    "Material request not found.");

            await CheckPermissionAsync(
                materialRequest.ProjectId, currentUserId, "edit");

            if (materialRequest.Status != "Pending")
                throw new InvalidOperationException(
                    "This request has already been reviewed.");

            var status = request.Status.Trim();

            if (status != "Approved" && status != "Rejected")
                throw new InvalidOperationException(
                    "Status must be Approved or Rejected.");

            if (status == "Approved")
            {
                var material = await _materialRepository.GetByIdAsync(
                    materialRequest.MaterialId);

                if (material == null)
                    throw new KeyNotFoundException("Material not found.");

                if (material.AvailableQuantity <
                    materialRequest.RequestedQuantity)
                {
                    throw new InvalidOperationException(
                        "Insufficient material stock.");
                }

                material.AvailableQuantity -=
                    materialRequest.RequestedQuantity;

                if (material.AvailableQuantity <= 0)
                    material.Status = "OutOfStock";
                else if (material.AvailableQuantity <=
                         material.MinimumStockLevel)
                    material.Status = "LowStock";
                else
                    material.Status = "Available";

                _materialRepository.Update(material);
                await _materialRepository.SaveChangesAsync();
            }

            materialRequest.Status = status;
            materialRequest.ReviewedById = currentUserId;
            materialRequest.ReviewedBy =
                await _userManager.FindByIdAsync(currentUserId);
            materialRequest.ReviewRemarks = request.ReviewRemarks;
            materialRequest.ReviewedAt = DateTime.UtcNow;

            await _requestRepository.UpdateAsync(materialRequest);

            return MapToResponseDto(materialRequest);
        }

        private async Task CheckPermissionAsync(
            Guid projectId,
            string userId,
            string permission)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            if (project.CreatedById == userId)
                return;

            var member = await _projectMemberRepository
                .GetByProjectAndUserAsync(projectId, userId);

            if (member == null)
                throw new UnauthorizedAccessException(
                    "You are not a member of this project.");

            bool allowed = permission switch
            {
                "view" => member.CanView,
                "edit" => member.CanEdit,
                _ => false
            };

            if (!allowed)
                throw new UnauthorizedAccessException(
                    "You do not have permission to perform this action.");
        }

        private static MaterialRequestResponseDto MapToResponseDto(
            MaterialRequest request)
        {
            return new MaterialRequestResponseDto
            {
                Id = request.Id,

                ProjectId = request.ProjectId,
                ProjectName = request.Project?.ProjectName ?? string.Empty,

                MaterialId = request.MaterialId,
                MaterialName = request.Material?.MaterialName ?? string.Empty,

                RequestedById = request.RequestedById,
                RequestedByName = request.RequestedBy?.FullName
                    ?? string.Empty,

                RequestedQuantity = request.RequestedQuantity,
                Reason = request.Reason,
                Status = request.Status,

                ReviewedById = request.ReviewedById,
                ReviewedByName = request.ReviewedBy?.FullName,

                ReviewRemarks = request.ReviewRemarks,

                RequestedAt = request.RequestedAt,
                ReviewedAt = request.ReviewedAt
            };
        }
    }
}