using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace WritersApp.Models
{
    public class User
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }
        public string Username { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string PasswordHash { get; set; } = null!;
        public string? Bio { get; set; }
        public string Role { get; set; } = "Author"; 
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}