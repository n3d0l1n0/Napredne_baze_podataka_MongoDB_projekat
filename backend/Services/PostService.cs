using Microsoft.Extensions.Options;
using MongoDB.Driver;
using MongoDB.Bson;
using WritersApp.Models;
using WritersApp.Settings;

namespace WritersApp.Services
{
    public class PostService
    {
        private readonly IMongoCollection<Post> _posts;
        private readonly IMongoCollection<Post> _latestCappedCollection; 

        public PostService(IOptions<StoryDatabaseSettings> dbSettings)
        {
            var client = new MongoClient(dbSettings.Value.ConnectionString);
            var database = client.GetDatabase(dbSettings.Value.DatabaseName);
            
            _posts = database.GetCollection<Post>(dbSettings.Value.PostsCollectionName);
            _latestCappedCollection = database.GetCollection<Post>(dbSettings.Value.LatestPostsCappedCollectionName); 
        }

        public async Task<List<Post>> GetAllAsync() =>
            await _posts.Find(_ => true).SortByDescending(p => p.CreatedAt).ToListAsync();

        public async Task<Post?> GetByIdAsync(string id) =>
            await _posts.Find(x => x.Id == id).FirstOrDefaultAsync();

        public async Task<List<Post>> GetByTagAsync(string tag)
        {
            return await _posts.Find(p => p.Tags.Contains(tag)).ToListAsync();
        }
        public async Task<List<Post>> GetLatestFeedAsync(string userId) =>
            await _latestCappedCollection.Find(p => p.AuthorId == userId).SortByDescending(p => p.CreatedAt).ToListAsync();

        public async Task<List<Post>> SearchAsync(string keyword)
        {
            var filter = Builders<Post>.Filter.Text(keyword);
            return await _posts.Find(filter).ToListAsync();
        }

        public async Task CreateAsync(Post newPost)
        {
            await _posts.InsertOneAsync(newPost);
            await _latestCappedCollection.InsertOneAsync(newPost); 
        }

        public async Task<bool> UpdatePostAsync(string id, Post postUpdates)
        {
            var existingPost = await _posts.Find(p => p.Id == id).FirstOrDefaultAsync();
            
            if (existingPost == null) return false;

            existingPost.Title = postUpdates.Title;
            existingPost.Content = postUpdates.Content;
            existingPost.Tags = postUpdates.Tags;
            existingPost.ContentType = postUpdates.ContentType;
            existingPost.IsAnonymous = postUpdates.IsAnonymous;

            await _posts.ReplaceOneAsync(p => p.Id == id, existingPost);
            await _latestCappedCollection.ReplaceOneAsync(p => p.Id == id, existingPost);
            
            return true;
        }

        public async Task RemoveAsync(string id) 
        {
            await _posts.DeleteOneAsync(x => x.Id == id);
        }
        public async Task IncrementLikesAsync(string id)
        {
            var update = Builders<Post>.Update.Inc(p => p.LikesCount, 1);
            await _posts.UpdateOneAsync(p => p.Id == id, update);
        }

        public async Task ToggleLikeAsync(string postId, string userId)
        {
            var post = await _posts.Find(p => p.Id == postId).FirstOrDefaultAsync();
            if (post == null) return;

            UpdateDefinition<Post> update;

            if (post.LikedByUsers.Contains(userId))
            {
                update = Builders<Post>.Update.Pull(p => p.LikedByUsers, userId);
            }
            else
            {
                update = Builders<Post>.Update.AddToSet(p => p.LikedByUsers, userId);
            }

            await _posts.UpdateOneAsync(p => p.Id == postId, update);
            await _latestCappedCollection.UpdateOneAsync(p => p.Id == postId, update);
        }

        //Komentari
        public async Task AddCommentAsync(string postId, Comment newComment)
        {
            newComment.Id = ObjectId.GenerateNewId().ToString();
            var update = Builders<Post>.Update.Push(p => p.Comments, newComment);
            await _posts.UpdateOneAsync(p => p.Id == postId, update);
            await _latestCappedCollection.UpdateOneAsync(p => p.Id == postId, update);
        }

        public async Task<bool> UpdateCommentAsync(string postId, string commentId, string userId, string newText)
        {
            var post = await _posts.Find(p => p.Id == postId).FirstOrDefaultAsync();
            if (post == null) return false;

            var comment = post.Comments.FirstOrDefault(c => c.Id == commentId);
            if (comment == null || comment.UserId != userId) return false;

            comment.Text = newText;
            await _posts.ReplaceOneAsync(p => p.Id == postId, post);
            return true;
        }

        public async Task<bool> DeleteCommentAsync(string postId, string commentId, string userId)
        {
            var post = await _posts.Find(p => p.Id == postId).FirstOrDefaultAsync();
            if (post == null) return false;

            var comment = post.Comments.FirstOrDefault(c => c.Id == commentId);
            if (comment == null || comment.UserId != userId) return false;

            post.Comments.Remove(comment);
            await _posts.ReplaceOneAsync(p => p.Id == postId, post);
            return true;
        }
    }
}