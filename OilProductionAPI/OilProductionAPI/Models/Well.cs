namespace OilProductionAPI.Models
{
    public class Well
    {
        public int Id { get; internal set; }
        public int OilFieldId { get; set; }
        public string Number { get; set; } = string.Empty;
        public double Depth { get; set; } // метры
        public DateOnly CommissioningDate { get; set; }
        public WellStatus Status { get; private set; } = WellStatus.Stopped;

        public int CalculateAge()
        {
            var today = DateOnly.FromDateTime(DateTime.Today);
            int years = today.Year - CommissioningDate.Year;
            if (CommissioningDate.AddYears(years) > today)
            {
                years--;
            }

            return years;
        }

        public bool IsActive()
        {
            return Status == WellStatus.Active;
        }

        public void Start()
        {
            if (Status != WellStatus.Stopped)
            {
                throw new InvalidOperationException("Запустить можно только остановленную скважину.");
            }

            Status = WellStatus.Active;
        }

        public void Stop()
        {
            if (!IsActive())
            {
                throw new InvalidOperationException("Остановить можно только работающую скважину.");
            }

            Status = WellStatus.Stopped;
        }

        public void StartMaintenance()
        {
            if (Status != WellStatus.Stopped)
            {
                throw new InvalidOperationException("Перед обслуживанием скважину нужно остановить.");
            }

            Status = WellStatus.Maintenance;
        }

        public void FinishMaintenance()
        {
            if (Status != WellStatus.Maintenance)
            {
                throw new InvalidOperationException("Скважина не находится на обслуживании.");
            }

            Status = WellStatus.Stopped;
        }
    }
}
