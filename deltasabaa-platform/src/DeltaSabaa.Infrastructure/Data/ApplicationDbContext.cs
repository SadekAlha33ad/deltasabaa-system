using Microsoft.EntityFrameworkCore;
using DeltaSabaa.Infrastructure.Security;
using DeltaSabaa.Infrastructure.Forms;

namespace DeltaSabaa.Infrastructure.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }
        public DbSet<RoleEntity> Roles { get; set; }
        public DbSet<PermissionEntity> Permissions { get; set; }
        public DbSet<RolePermissionBridge> RolePermissions { get; set; }
        public DbSet<FormTemplate> FormTemplates { get; set; }
        public DbSet<FormSubmission> FormSubmissions { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<RolePermissionBridge>()
                .HasIndex(rp => new { rp.RoleId, rp.PermissionId, rp.ResourceScope }).IsUnique();
            modelBuilder.Entity<RoleEntity>().HasIndex(r => r.Name).IsUnique();
            modelBuilder.Entity<PermissionEntity>().HasIndex(p => p.Code).IsUnique();
            modelBuilder.Entity<FormTemplate>().Property(f => f.Schema).HasColumnType("jsonb");
            modelBuilder.Entity<FormTemplate>().Property(f => f.UiConfig).HasColumnType("jsonb");
            modelBuilder.Entity<FormSubmission>().Property(f => f.Data).HasColumnType("jsonb");
            modelBuilder.Entity<FormTemplate>().HasIndex(f => f.Code).IsUnique();
            modelBuilder.Entity<FormTemplate>().HasIndex(f => f.IsActive);
            modelBuilder.Entity<FormTemplate>().HasIndex(f => f.Schema).HasMethod("gin");
        }
    }
}
