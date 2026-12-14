using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OilProductionAPI.Data;
using OilProductionAPI.Models;

namespace OilProductionAPI.Controllers
{
    [ApiController]
    [Route("api/reports")]
    [Authorize]
    public class ReportsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ReportsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("wells")]
        public IActionResult GetWells(int? oilFieldId, WellStatus? status)
        {
            if (status.HasValue && !Enum.IsDefined(status.Value))
            {
                return BadRequest("Неизвестный статус скважины.");
            }

            var report = _context.Wells.AsNoTracking()
                .Join(_context.OilFields,
                    well => well.OilFieldId,
                    field => field.Id,
                    (well, field) => new { well, field })
                .Where(item => !oilFieldId.HasValue || item.field.Id == oilFieldId)
                .Where(item => !status.HasValue || item.well.Status == status)
                .OrderBy(item => item.field.Name)
                .ThenBy(item => item.well.Number)
                .Select(item => new
                {
                    OilFieldId = item.field.Id,
                    OilFieldName = item.field.Name,
                    item.field.Region,
                    WellId = item.well.Id,
                    item.well.Number,
                    item.well.Depth,
                    item.well.Status,
                    YearsInOperation = item.well.CalculateAge()
                })
                .ToList();

            return Ok(report);
        }

        [HttpGet("production")]
        public IActionResult GetProduction(DateOnly? from, DateOnly? to)
        {
            if (from > to)
            {
                return BadRequest("Начало периода не может быть позже его окончания.");
            }

            var report = _context.ProductionRecords.AsNoTracking()
                .Where(record => !from.HasValue || record.Date >= from)
                .Where(record => !to.HasValue || record.Date <= to)
                .Join(_context.Wells,
                    record => record.WellId,
                    well => well.Id,
                    (record, well) => new { record, well })
                .Join(_context.OilFields,
                    item => item.well.OilFieldId,
                    field => field.Id,
                    (item, field) => new { item.record, item.well, field })
                .OrderBy(item => item.record.Date)
                .ThenBy(item => item.record.WellId)
                .Select(item => new
                {
                    RecordId = item.record.Id,
                    OilFieldName = item.field.Name,
                    item.record.WellId,
                    WellNumber = item.well.Number,
                    item.record.Date,
                    item.record.OilVolume,
                    item.record.WaterVolume,
                    item.record.GasVolume,
                    item.record.WorkingHours,
                    LiquidVolume = item.record.CalculateLiquidVolume(),
                    WaterCut = item.record.CalculateWaterCut(),
                    HourlyProduction = item.record.CalculateHourlyProduction(),
                    Downtime = item.record.CalculateDowntime()
                })
                .ToList();

            return Ok(report);
        }

        [HttpGet("ranking")]
        public IActionResult GetRanking()
        {
            var report = _context.ProductionRecords
                .Join(_context.Wells,
                    record => record.WellId,
                    well => well.Id,
                    (record, well) => new { record, well })
                .GroupBy(item => new { item.well.Id, item.well.Number, item.well.OilFieldId })
                .Select(group => new
                {
                    WellId = group.Key.Id,
                    WellNumber = group.Key.Number,
                    group.Key.OilFieldId,
                    TotalOil = group.Sum(item => item.record.OilVolume)
                })
                .OrderByDescending(item => item.TotalOil)
                .ThenBy(item => item.WellId)
                .ToList();

            return Ok(report);
        }

        [HttpGet("reserves")]
        public IActionResult GetReserves()
        {
            // Сначала суммируем добычу всех скважин каждого месторождения.
            var totals = _context.ProductionRecords
                .Join(_context.Wells,
                    record => record.WellId,
                    well => well.Id,
                    (record, well) => new { well.OilFieldId, record.OilVolume })
                .GroupBy(item => item.OilFieldId)
                .Select(group => new
                {
                    OilFieldId = group.Key,
                    TotalOil = group.Sum(item => item.OilVolume)
                })
                .ToDictionary(item => item.OilFieldId, item => item.TotalOil);

            // Для месторождений без записей GetValueOrDefault вернёт ноль.
            var report = _context.OilFields.AsNoTracking()
                .OrderBy(field => field.Name)
                .AsEnumerable()
                .Select(field =>
                {
                    double total = totals.GetValueOrDefault(field.Id);
                    return new
                    {
                        OilFieldId = field.Id,
                        OilFieldName = field.Name,
                        Age = field.CalculateAge(),
                        field.InitialReserves,
                        TotalOil = total,
                        RemainingReserves = field.CalculateRemainingReserves(total),
                        DepletionPercentage = field.CalculateDepletionPercentage(total)
                    };
                })
                .ToList();

            return Ok(report);
        }

        [HttpGet("water-cut")]
        public IActionResult GetWaterCut(double minPercent = 50)
        {
            if (!double.IsFinite(minPercent) || minPercent < 0 || minPercent > 100)
            {
                return BadRequest("Порог обводнённости должен быть от 0 до 100%.");
            }

            var report = _context.ProductionRecords.AsNoTracking()
                .Where(record => record.WaterVolume > 0)
                .Join(_context.Wells,
                    record => record.WellId,
                    well => well.Id,
                    (record, well) => new { record, well })
                .Select(item => new
                {
                    item.record.WellId,
                    WellNumber = item.well.Number,
                    item.well.OilFieldId,
                    item.record.Date,
                    item.record.OilVolume,
                    item.record.WaterVolume,
                    WaterCut = item.record.CalculateWaterCut()
                })
                .AsEnumerable()
                .Where(item => item.WaterCut > minPercent)
                .OrderByDescending(item => item.WaterCut)
                .ToList();

            return Ok(report);
        }
    }
}
