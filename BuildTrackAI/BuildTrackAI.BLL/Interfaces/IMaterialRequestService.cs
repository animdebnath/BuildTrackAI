using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface IMaterialRequestService
    {
        Task<MaterialRequestResponseDto> CreateRequestAsync(
            CreateMaterialRequestDto request,
            string currentUserId);

        Task<List<MaterialRequestResponseDto>> GetRequestsByProjectIdAsync(
            Guid projectId,
            string currentUserId);

        Task<MaterialRequestResponseDto?> GetRequestByIdAsync(
            Guid id,
            string currentUserId);

        Task<MaterialRequestResponseDto> ReviewRequestAsync(
            Guid id,
            ReviewMaterialRequestDto request,
            string currentUserId);
    }
}