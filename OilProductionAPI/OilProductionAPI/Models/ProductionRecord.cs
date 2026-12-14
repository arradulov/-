namespace OilProductionAPI.Models
{
    public class ProductionRecord
    {
        public int Id { get; internal set; }
        public int WellId { get; set; }
        public DateOnly Date { get; set; }
        public double OilVolume { get; set; } // м³ за сутки
        public double WaterVolume { get; set; }
        public double GasVolume { get; set; }
        public double WorkingHours { get; set; }

        public double CalculateLiquidVolume()
        {
            return OilVolume + WaterVolume;
        }

        public double? CalculateWaterCut()
        {
            double liquidVolume = CalculateLiquidVolume();
            if (liquidVolume == 0)
            {
                return null;
            }

            return WaterVolume / liquidVolume * 100;
        }

        public double? CalculateHourlyProduction()
        {
            if (WorkingHours == 0)
            {
                return null;
            }

            return OilVolume / WorkingHours;
        }

        public double CalculateDowntime()
        {
            return 24 - WorkingHours;
        }
    }
}
