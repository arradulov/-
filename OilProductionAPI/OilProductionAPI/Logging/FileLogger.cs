namespace OilProductionAPI.Logging
{
    public class FileLogger : ILogger
    {
        private readonly string _categoryName;
        private readonly string _filePath;
        private static readonly object _lock = new object();

        public FileLogger(string categoryName, string filePath)
        {
            _categoryName = categoryName;
            _filePath = filePath;
        }

        public IDisposable? BeginScope<TState>(TState state)
            where TState : notnull
        {
            return null;
        }

        public bool IsEnabled(LogLevel logLevel)
        {
            return logLevel != LogLevel.None;
        }

        public void Log<TState>(
            LogLevel logLevel,
            EventId eventId,
            TState state,
            Exception? exception,
            Func<TState, Exception?, string> formatter)
        {
            if (!IsEnabled(logLevel))
            {
                return;
            }

            string message = formatter(state, exception);
            string logLine =
                $"{DateTime.Now:yyyy-MM-dd HH:mm:ss} " +
                $"[{logLevel}] {_categoryName}: {message}";

            if (exception != null)
            {
                logLine += Environment.NewLine + exception;
            }

            lock (_lock)
            {
                string? directory = Path.GetDirectoryName(_filePath);

                if (!string.IsNullOrEmpty(directory))
                {
                    Directory.CreateDirectory(directory);
                }

                File.AppendAllText(
                    _filePath,
                    logLine + Environment.NewLine);
            }
        }
    }
}
