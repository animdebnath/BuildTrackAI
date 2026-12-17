
using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BuildTrackAI.DAL.Migrations
{
    /// <inheritdoc />
    public partial class AddDailyProgressReportTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "DailyProgressReports",
                columns: table => new
                {
                    Id = table.Column<Guid>(
                        type: "uniqueidentifier",
                        nullable: false),

                    ProjectId = table.Column<Guid>(
                        type: "uniqueidentifier",
                        nullable: false),

                    SiteId = table.Column<Guid>(
                        type: "uniqueidentifier",
                        nullable: false),

                    SubmittedById = table.Column<string>(
                        type: "nvarchar(450)",
                        nullable: false),

                    WorkDescription = table.Column<string>(
                        type: "nvarchar(1000)",
                        maxLength: 1000,
                        nullable: false),

                    WorkDate = table.Column<DateTime>(
                        type: "datetime2",
                        nullable: false),

                    CompletionPercentage = table.Column<decimal>(
                        type: "decimal(5,2)",
                        nullable: false),

                    NumberOfWorkers = table.Column<int>(
                        type: "int",
                        nullable: false),

                    WeatherCondition = table.Column<string>(
                        type: "nvarchar(100)",
                        maxLength: 100,
                        nullable: true),

                    Challenges = table.Column<string>(
                        type: "nvarchar(2000)",
                        maxLength: 2000,
                        nullable: true),

                    AdditionalNotes = table.Column<string>(
                        type: "nvarchar(2000)",
                        maxLength: 2000,
                        nullable: true),

                    SubmittedAt = table.Column<DateTime>(
                        type: "datetime2",
                        nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey(
                        "PK_DailyProgressReports",
                        x => x.Id);

                    table.ForeignKey(
                        name: "FK_DailyProgressReports_AspNetUsers_SubmittedById",
                        column: x => x.SubmittedById,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.NoAction);

                    table.ForeignKey(
                        name: "FK_DailyProgressReports_Projects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.NoAction);

                    table.ForeignKey(
                        name: "FK_DailyProgressReports_Sites_SiteId",
                        column: x => x.SiteId,
                        principalTable: "Sites",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.NoAction);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DailyProgressReports_ProjectId",
                table: "DailyProgressReports",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_DailyProgressReports_SiteId",
                table: "DailyProgressReports",
                column: "SiteId");

            migrationBuilder.CreateIndex(
                name: "IX_DailyProgressReports_SubmittedById",
                table: "DailyProgressReports",
                column: "SubmittedById");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DailyProgressReports");
        }
    }
}
