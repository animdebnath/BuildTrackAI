
namespace BuildTrackAI.BLL.DTOs
{
    public class UpdateMemberPermissionsRequestDto
    {
        public bool CanView { get; set; }

        public bool CanEdit { get; set; }

        public bool CanDelete { get; set; }
    }
}
