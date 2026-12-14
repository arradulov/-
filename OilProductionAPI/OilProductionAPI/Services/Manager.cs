using OilProductionAPI.Data;
using OilProductionAPI.Models;

namespace OilProductionAPI.Services
{
    public class Manager
    {
        private readonly AppDbContext _context;
        private readonly ILogger<Manager> _logger;

        public Manager(AppDbContext context, ILogger<Manager> logger)
        {
            _context = context;
            _logger = logger;
        }

        // operation — одно из действий модели Well, например well => well.Start().
        public Well ChangeStatus(int id, Action<Well> operation)
        {
            var well = _context.Wells.Find(id);
            if (well == null)
            {
                throw new KeyNotFoundException("Скважина не найдена.");
            }

            var previousStatus = well.Status;
            operation(well);
            _context.SaveChanges();

            _logger.LogInformation("Скважина {Id} перешла из {OldStatus} в {NewStatus}",
                id, previousStatus, well.Status);
            return well;
        }

        // При редактировании записи её прежний объём учитывать второй раз нельзя.
        public double GetTotalProduction(int oilFieldId, int exceptRecordId = 0)
        {
            return _context.ProductionRecords
                .Join(_context.Wells,
                    record => record.WellId,
                    well => well.Id,
                    (record, well) => new { record, well })
                .Where(item => item.well.OilFieldId == oilFieldId
                    && item.record.Id != exceptRecordId)
                .Sum(item => item.record.OilVolume);
        }
    }
}
