
using BuildTrackAI.DAL.Entities;
using BuildTrackAI.DAL.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

using DailyProgressReportEntity = BuildTrackAI.DAL.Entities.DailyProgressReport;

namespace BuildTrackAI.DAL.EF
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(
            DbContextOptions<ApplicationDbContext> options
        ) : base(options)
        {
        }

        // Project Management
        public DbSet<Project> Projects { get; set; }
        public DbSet<ProjectMember> ProjectMembers { get; set; }
        public DbSet<ProjectTask> ProjectTasks { get; set; }

        // Site Management
        public DbSet<Site> Sites { get; set; }

        // Material Management
        public DbSet<Material> Materials { get; set; }
        public DbSet<MaterialRequest> MaterialRequests { get; set; }

        // Daily Progress
        public DbSet<DailyProgressReportEntity> DailyProgressReports { get; set; }

        // Expense Management
        public DbSet<ProjectExpense> ProjectExpenses { get; set; }

        // Issue Management
        public DbSet<SiteIssue> SiteIssues { get; set; }

        // Inventory Management
        public DbSet<InventoryItem> InventoryItems { get; set; }
        public DbSet<Warehouse> Warehouses { get; set; }
        public DbSet<StockTransaction> StockTransactions { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Project Member Relationships
            builder.Entity<ProjectMember>()
                .HasOne(pm => pm.Project)
                .WithMany()
                .HasForeignKey(pm => pm.ProjectId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<ProjectMember>()
                .HasOne(pm => pm.User)
                .WithMany()
                .HasForeignKey(pm => pm.UserId)
                .OnDelete(DeleteBehavior.NoAction);

            // Project Task Relationships
            builder.Entity<ProjectTask>()
                .HasOne(pt => pt.Project)
                .WithMany()
                .HasForeignKey(pt => pt.ProjectId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<ProjectTask>()
                .HasOne(pt => pt.AssignedTo)
                .WithMany()
                .HasForeignKey(pt => pt.AssignedToId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<ProjectTask>()
                .HasOne(pt => pt.CreatedBy)
                .WithMany()
                .HasForeignKey(pt => pt.CreatedById)
                .OnDelete(DeleteBehavior.NoAction);

            // Site Relationships
            builder.Entity<Site>()
                .HasOne(s => s.Project)
                .WithMany()
                .HasForeignKey(s => s.ProjectId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<Site>()
                .HasOne(s => s.SiteManager)
                .WithMany()
                .HasForeignKey(s => s.SiteManagerId)
                .OnDelete(DeleteBehavior.NoAction);

            // Material Relationships
            builder.Entity<Material>()
                .HasOne(m => m.Project)
                .WithMany()
                .HasForeignKey(m => m.ProjectId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<Material>()
                .HasOne(m => m.CreatedBy)
                .WithMany()
                .HasForeignKey(m => m.CreatedById)
                .OnDelete(DeleteBehavior.NoAction);

            // Material Request Relationships
            builder.Entity<MaterialRequest>()
                .HasOne(mr => mr.Project)
                .WithMany()
                .HasForeignKey(mr => mr.ProjectId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<MaterialRequest>()
                .HasOne(mr => mr.Material)
                .WithMany()
                .HasForeignKey(mr => mr.MaterialId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<MaterialRequest>()
                .HasOne(mr => mr.RequestedBy)
                .WithMany()
                .HasForeignKey(mr => mr.RequestedById)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<MaterialRequest>()
                .HasOne(mr => mr.ReviewedBy)
                .WithMany()
                .HasForeignKey(mr => mr.ReviewedById)
                .OnDelete(DeleteBehavior.NoAction);

            // Daily Progress Report
            builder.Entity<DailyProgressReportEntity>()
                .HasOne(d => d.Project)
                .WithMany()
                .HasForeignKey(d => d.ProjectId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<DailyProgressReportEntity>()
                .HasOne(d => d.Site)
                .WithMany()
                .HasForeignKey(d => d.SiteId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<DailyProgressReportEntity>()
                .HasOne(d => d.SubmittedBy)
                .WithMany()
                .HasForeignKey(d => d.SubmittedById)
                .OnDelete(DeleteBehavior.NoAction);

            // Project Expense Relationships
            builder.Entity<ProjectExpense>()
                .HasOne(e => e.Project)
                .WithMany()
                .HasForeignKey(e => e.ProjectId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<ProjectExpense>()
                .HasOne(e => e.RecordedBy)
                .WithMany()
                .HasForeignKey(e => e.RecordedById)
                .OnDelete(DeleteBehavior.NoAction);

            // Site Issue Relationships
            builder.Entity<SiteIssue>()
                .HasOne(i => i.Project)
                .WithMany()
                .HasForeignKey(i => i.ProjectId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<SiteIssue>()
                .HasOne(i => i.Site)
                .WithMany()
                .HasForeignKey(i => i.SiteId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<SiteIssue>()
                .HasOne(i => i.ReportedBy)
                .WithMany()
                .HasForeignKey(i => i.ReportedById)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<SiteIssue>()
                .HasOne(i => i.AssignedTo)
                .WithMany()
                .HasForeignKey(i => i.AssignedToId)
                .OnDelete(DeleteBehavior.NoAction);

            // Inventory Item Relationships
            builder.Entity<InventoryItem>()
                .HasOne(i => i.Material)
                .WithMany()
                .HasForeignKey(i => i.MaterialId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<InventoryItem>()
                .HasOne(i => i.Warehouse)
                .WithMany(w => w.InventoryItems)
                .HasForeignKey(i => i.WarehouseId)
                .OnDelete(DeleteBehavior.NoAction);

            // Stock Transaction Relationships
            builder.Entity<StockTransaction>()
                .HasOne(st => st.InventoryItem)
                .WithMany()
                .HasForeignKey(st => st.InventoryItemId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<StockTransaction>()
                .HasOne(st => st.Project)
                .WithMany()
                .HasForeignKey(st => st.ProjectId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<StockTransaction>()
                .HasOne(st => st.PerformedBy)
                .WithMany()
                .HasForeignKey(st => st.PerformedById)
                .OnDelete(DeleteBehavior.NoAction);
        }
    }
}
