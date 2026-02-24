using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace WritersApp.Models
{
    [BsonIgnoreExtraElements] 
    public class Post
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        public string Title { get; set; } = null!;
        public string Content { get; set; } = null!;
        public string ContentType { get; set; } = null!;

        [BsonRepresentation(BsonType.ObjectId)]
        public string? AuthorId { get; set; }
        public string? AuthorName { get; set; }
        public bool IsAnonymous { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public List<string> Tags { get; set; } = new List<string>();
        public List<Comment> Comments { get; set; } = new List<Comment>();
        public List<string> LikedByUsers { get; set; } = new List<string>();
        [BsonIgnore] 
        public int LikesCount => LikedByUsers != null ? LikedByUsers.Count : 0;
    }
}