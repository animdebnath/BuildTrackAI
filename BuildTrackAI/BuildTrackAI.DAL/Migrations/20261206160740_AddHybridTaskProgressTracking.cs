using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildTrackAI.DAL.Migrations
{
    /// <inheritdoc />
    public partial class AddHybridTaskProgressTracking : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ChecklistJson",
                table: "ProjectTasks",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ApprovalStatus",
                table: "DailyProgressReports",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ReviewComments",
                table: "DailyProgressReports",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ReviewedAt",
                table: "DailyProgressReports",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ReviewedById",
                table: "DailyProgressReports",
                type: "nvarchar(450)",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "TaskId",
                table: "DailyProgressReports",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_DailyProgressReports_ReviewedById",
                table: "DailyProgressReports",
                column: "ReviewedById");

            migrationBuilder.CreateIndex(
                name: "IX_DailyProgressReports_TaskId",
                table: "DailyProgressReports",
                column: "TaskId");

            migrationBuilder.AddForeignKey(
                name: "FK_DailyProgressReports_AspNetUsers_ReviewedById",
                table: "DailyProgressReports",
                column: "ReviewedById",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_DailyProgressReports_ProjectTasks_TaskId",
                table: "DailyProgressReports",
                column: "TaskId",
                principalTable: "ProjectTasks",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_DailyProgressReports_AspNetUsers_ReviewedById",
                table: "DailyProgressReports");

            migrationBuilder.DropForeignKey(
                name: "FK_DailyProgressReports_ProjectTasks_TaskId",
                table: "DailyProgressReports");

            migrationBuilder.DropIndex(
                name: "IX_DailyProgressReports_ReviewedById",
                table: "DailyProgressReports");

            migrationBuilder.DropIndex(
                name: "IX_DailyProgressReports_TaskId",
                table: "DailyProgressReports");

            migrationBuilder.DropColumn(
                name: "ChecklistJson",
                table: "ProjectTasks");

            migrationBuilder.DropColumn(
                name: "ApprovalStatus",
                table: "DailyProgressReports");

            migrationBuilder.DropColumn(
                name: "ReviewComments",
                table: "DailyProgressReports");

            migrationBuilder.DropColumn(
                name: "ReviewedAt",
                table: "DailyProgressReports");

            migrationBuilder.DropColumn(
                name: "ReviewedById",
                table: "DailyProgressReports");

            migrationBuilder.DropColumn(
                name: "TaskId",
                table: "DailyProgressReports");
        }
    }
}
