using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using BuildTrackAI.DAL.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.BLL.Services
{
    public class MaterialService : IMaterialService
    {
        private readonly IMaterialRepository _materialRepository;
        private readonly IProjectRepository _projectRepository;
        private readonly IProjectMemberRepository _projectMemberRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public MaterialService(
            IMaterialRepository materialRepository,
            IProjectRepository projectRepository,
            IProjectMemberRepository projectMemberRepository,
            UserManager<ApplicationUser> userManager)
        {
            _materialRepository = materialRepository;
            _projectRepository = projectRepository;
            _projectMemberRepository = projectMemberRepository;
            _userManager = userManager;
        }

        public async Task<MaterialResponseDto> CreateMaterialAsync(
            CreateMaterialDto request,
            string currentUserId)
        {
            ValidateQuantities(
                request.AvailableQuantity,
                request.MinimumStockLevel,
                request.UnitPrice);

            var project = await _projectRepository.GetByIdAsync(request.ProjectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            await CheckPermissionAsync(
                request.ProjectId, currentUserId, "edit");

            var material = new Material
            {
                ProjectId = request.ProjectId,
                Project = project,
                MaterialName = request.MaterialName.Trim(),
                Category = request.Category.Trim(),
                Unit = request.Unit.Trim(),
                AvailableQuantity = request.AvailableQuantity,
                MinimumStockLevel = request.MinimumStockLevel,
                UnitPrice = request.UnitPrice,
                SupplierName = request.SupplierName?.Trim(),
                CreatedById = currentUserId,
                CreatedAt = DateTime.UtcNow
            };

            material.Status = CalculateStatus(material);

            await _materialRepository.AddAsync(material);
            await _materialRepository.SaveChangesAsync();

            return await MapToResponseDtoAsync(material);
        }

        public async Task<List<MaterialResponseDto>> GetMaterialsByProjectIdAsync(
            Guid projectId,
            string currentUserId)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            await CheckPermissionAsync(projectId, currentUserId, "view");

            var materials = await _materialRepository
                .GetByProjectIdAsync(projectId);

            var result = new List<MaterialResponseDto>();

            foreach (var material in materials)
            {
                result.Add(await MapToResponseDtoAsync(material));
            }

            return result;
        }

        public async Task<MaterialResponseDto?> GetMaterialByIdAsync(
            Guid id,
            string currentUserId)
        {
            var material = await _materialRepository.GetByIdAsync(id);

            if (material == null)
                return null;

            await CheckPermissionAsync(
                material.ProjectId, currentUserId, "view");

            return await MapToResponseDtoAsync(material);
        }

        public async Task<bool> UpdateMaterialAsync(
            Guid id,
            UpdateMaterialRequestDto request,
            string currentUserId)
        {
            ValidateQuantities(
                request.AvailableQuantity,
                request.MinimumStockLevel,
                request.UnitPrice);

            var material = await _materialRepository.GetByIdAsync(id);

            if (material == null)
                return false;

            await CheckPermissionAsync(
                material.ProjectId, currentUserId, "edit");

            material.MaterialName = request.MaterialName.Trim();
            material.Category = request.Category.Trim();
            material.Unit = request.Unit.Trim();
            material.AvailableQuantity = request.AvailableQuantity;
            material.MinimumStockLevel = request.MinimumStockLevel;
            material.UnitPrice = request.UnitPrice;
            material.SupplierName = request.SupplierName?.Trim();

            material.Status = CalculateStatus(material);
            material.UpdatedAt = DateTime.UtcNow;

            _materialRepository.Update(material);
            await _materialRepository.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteMaterialAsync(
            Guid id,
            string currentUserId)
        {
            var material = await _materialRepository.GetByIdAsync(id);

            if (material == null)
                return false;

            await CheckPermissionAsync(
                material.ProjectId, currentUserId, "delete");

            _materialRepository.Delete(material);
            await _materialRepository.SaveChangesAsync();

            return true;
        }

        private async Task CheckPermissionAsync(
            Guid projectId,
            string userId,
            string permission)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            // Project Owner has full access
            if (project.CreatedById == userId)
                return;

            var member = await _projectMemberRepository
                .GetByProjectAndUserAsync(projectId, userId);

            if (member == null)
                throw new UnauthorizedAccessException(
                    "You are not a member of this project.");

            bool hasPermission = permission switch
            {
                "view" => member.CanView,
                "edit" => member.CanEdit,
                "delete" => member.CanDelete,
                _ => false
            };

            if (!hasPermission)
                throw new UnauthorizedAccessException(
                    "You do not have permission to perform this action.");
        }

        private static string CalculateStatus(Material material)
        {
            if (material.AvailableQuantity <= 0)
                return "OutOfStock";

            if (material.AvailableQuantity <= material.MinimumStockLevel)
                return "LowStock";

            return "Available";
        }

        private static void ValidateQuantities(
            decimal availableQuantity,
            decimal minimumStockLevel,
            decimal unitPrice)
        {
            if (availableQuantity < 0)
                throw new ArgumentException(
                    "Available quantity cannot be negative.");

            if (minimumStockLevel < 0)
                throw new ArgumentException(
                    "Minimum stock level cannot be negative.");

            if (unitPrice < 0)
                throw new ArgumentException(
                    "Unit price cannot be negative.");
        }

        private async Task<MaterialResponseDto> MapToResponseDtoAsync(
            Material material)
        {
            var creator = await _userManager.FindByIdAsync(
                material.CreatedById);

            return new MaterialResponseDto
            {
                Id = material.Id,
                ProjectId = material.ProjectId,
                ProjectName = material.Project?.ProjectName ?? string.Empty,
                MaterialName = material.MaterialName,
                Category = material.Category,
                Unit = material.Unit ?? string.Empty,
                AvailableQuantity = material.AvailableQuantity,
                MinimumStockLevel = material.MinimumStockLevel,
                UnitPrice = material.UnitPrice,
                TotalStockValue =
                    material.AvailableQuantity * material.UnitPrice,
                SupplierName = material.SupplierName,
                Status = material.Status,
                CreatedById = material.CreatedById,
                CreatedByName = creator?.FullName ?? string.Empty,
                CreatedAt = material.CreatedAt,
                UpdatedAt = material.UpdatedAt
            };
        }
    }
}