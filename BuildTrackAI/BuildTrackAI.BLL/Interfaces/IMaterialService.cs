using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface IMaterialService
    {
        Task<MaterialResponseDto> CreateMaterialAsync(
            CreateMaterialDto request,
            string currentUserId);

        Task<List<MaterialResponseDto>> GetMaterialsByProjectIdAsync(
            Guid projectId,
            string currentUserId);

        Task<MaterialResponseDto?> GetMaterialByIdAsync(
            Guid id,
            string currentUserId);

        Task<bool> UpdateMaterialAsync(
            Guid id,
            UpdateMaterialRequestDto request,
            string currentUserId);

        Task<bool> DeleteMaterialAsync(
            Guid id,
            string currentUserId);
    }
}