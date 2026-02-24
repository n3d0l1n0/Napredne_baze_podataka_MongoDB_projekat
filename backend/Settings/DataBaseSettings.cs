namespace WritersApp.Settings
{
    public class StoryDatabaseSettings
    {
        public string ConnectionString { get; set; } = null!;
        public string DatabaseName { get; set; } = null!;
        public string PostsCollectionName { get; set; } = null!;
        public string UsersCollectionName { get; set; } = null!;
        public string LatestPostsCappedCollectionName { get; set; } = null!;
    }
}