using System;
using System.Collections.Generic;
using System.Text;


namespace BuildTrackAI.BLL.DTOs.ProjectMember
{
    public class UpdateProjectMemberRequestDto
    {
        public string Role { get; set; } = "Member";

        public bool CanView { get; set; } = true;
        public bool CanEdit { get; set; }
        public bool CanDelete { get; set; }
    }
}
