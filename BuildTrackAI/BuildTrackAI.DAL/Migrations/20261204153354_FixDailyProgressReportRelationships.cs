using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildTrackAI.DAL.Migrations
{
    /// <inheritdoc />
    public partial class FixDailyProgressReportRelationships : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_DailyProgressReports_AspNetUsers_SubmittedById",
                table: "DailyProgressReports");

            migrationBuilder.DropForeignKey(
                name: "FK_DailyProgressReports_Projects_ProjectId",
                table: "DailyProgressReports");

            migrationBuilder.DropForeignKey(
                name: "FK_DailyProgressReports_Sites_SiteId",
                table: "DailyProgressReports");

            migrationBuilder.AddForeignKey(
                name: "FK_DailyProgressReports_AspNetUsers_SubmittedById",
                table: "DailyProgressReports",
                column: "SubmittedById",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_DailyProgressReports_Projects_ProjectId",
                table: "DailyProgressReports",
                column: "ProjectId",
                principalTable: "Projects",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_DailyProgressReports_Sites_SiteId",
                table: "DailyProgressReports",
                column: "SiteId",
                principalTable: "Sites",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_DailyProgressReports_AspNetUsers_SubmittedById",
                table: "DailyProgressReports");

            migrationBuilder.DropForeignKey(
                name: "FK_DailyProgressReports_Projects_ProjectId",
                table: "DailyProgressReports");

            migrationBuilder.DropForeignKey(
                name: "FK_DailyProgressReports_Sites_SiteId",
                table: "DailyProgressReports");

            migrationBuilder.AddForeignKey(
                name: "FK_DailyProgressReports_AspNetUsers_SubmittedById",
                table: "DailyProgressReports",
                column: "SubmittedById",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_DailyProgressReports_Projects_ProjectId",
                table: "DailyProgressReports",
                column: "ProjectId",
                principalTable: "Projects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_DailyProgressReports_Sites_SiteId",
                table: "DailyProgressReports",
                column: "SiteId",
                principalTable: "Sites",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
