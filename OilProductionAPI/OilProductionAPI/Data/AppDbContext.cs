using Microsoft.EntityFrameworkCore;
using OilProductionAPI.Models;

namespace OilProductionAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<OilField> OilFields { get; set; }
        public DbSet<Well> Wells { get; set; }
        public DbSet<ProductionRecord> ProductionRecords { get; set; }
        public DbSet<User> Users { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Well>()
                .HasOne<OilField>()
                .WithMany()
                .HasForeignKey(well => well.OilFieldId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ProductionRecord>()
                .HasOne<Well>()
                .WithMany()
                .HasForeignKey(record => record.WellId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Well>()
                .HasIndex(well => new { well.OilFieldId, well.Number })
                .IsUnique();

            modelBuilder.Entity<ProductionRecord>()
                .HasIndex(record => new { record.WellId, record.Date })
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(user => user.Login)
                .IsUnique();
        }
    }
}
