namespace OilProductionAPI.Models
{
    public class OilField
    {
        public int Id { get; internal set; }
        public string Name { get; set; } = string.Empty;
        public string Region { get; set; } = string.Empty;
        public int DiscoveryYear { get; set; }
        public double InitialReserves { get; set; } // м³

        public int CalculateAge()
        {
            return DateTime.Today.Year - DiscoveryYear;
        }

        public double CalculateRemainingReserves(double totalProduction)
        {
            // Убираем погрешность double при вычитании дробных объёмов.
            return Math.Round(InitialReserves - totalProduction, 9);
        }

        public double CalculateDepletionPercentage(double totalProduction)
        {
            return Math.Round(totalProduction / InitialReserves * 100, 6);
        }
    }
}
