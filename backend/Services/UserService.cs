using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using MongoDB.Driver;
using WritersApp.Models;
using WritersApp.Settings;
using WritersApp.Controllers;

namespace WritersApp.Services
{
    public class UserService
    {
        private readonly IMongoCollection<User> _usersCollection;
        private readonly IMongoCollection<Post> _postsCollection;

        public UserService(IOptions<StoryDatabaseSettings> dbSettings)
        {
            var client = new MongoClient(dbSettings.Value.ConnectionString);
            var database = client.GetDatabase(dbSettings.Value.DatabaseName);
            _usersCollection = database.GetCollection<User>(dbSettings.Value.UsersCollectionName);
            _postsCollection = database.GetCollection<Post>(dbSettings.Value.PostsCollectionName);
        }

        public async Task<List<User>> GetAllAsync() =>
            await _usersCollection.Find(_ => true).ToListAsync();

        public async Task<User?> GetByIdAsync(string id) =>
            await _usersCollection.Find(x => x.Id == id).FirstOrDefaultAsync();

        public async Task CreateAsync(User newUser) =>
            await _usersCollection.InsertOneAsync(newUser);

        public async Task UpdateAsync(string id, User updatedUser) =>
            await _usersCollection.ReplaceOneAsync(x => x.Id == id, updatedUser);

        public async Task RemoveAsync(string id) =>
            await _usersCollection.DeleteOneAsync(x => x.Id == id);

        public async Task<User?> GetByEmailAsync(string email) => await _usersCollection.Find(x => x.Email == email).FirstOrDefaultAsync();

        public async Task<bool> UpdateBioAsync(string userId, string newBio)
        {
            var update = Builders<User>.Update.Set(u => u.Bio, newBio);
            var result = await _usersCollection.UpdateOneAsync(u => u.Id == userId, update);
            
            return result.ModifiedCount > 0;
        }

        public async Task<bool> UpdateProfileSettingsAsync(string userId, ProfileSettingsDto dto)
        {
            try 
            {
                var user = await _usersCollection.Find(u => u.Id == userId).FirstOrDefaultAsync();
                if (user == null) return false;

                string oldUsername = user.Username;

                if (!string.IsNullOrWhiteSpace(dto.Username)) user.Username = dto.Username;
                if (!string.IsNullOrWhiteSpace(dto.Email)) user.Email = dto.Email;
                if (!string.IsNullOrWhiteSpace(dto.Role)) user.Role = dto.Role;

                if (!string.IsNullOrWhiteSpace(dto.NewPassword))
                {
                    user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword); 
                }

                var result = await _usersCollection.ReplaceOneAsync(u => u.Id == userId, user);

                if (!string.IsNullOrWhiteSpace(dto.Username) && oldUsername != dto.Username)
                {
                    if (_postsCollection != null)
                    {
                        var filter = Builders<Post>.Filter.Eq(p => p.AuthorId, userId);
                        var update = Builders<Post>.Update.Set(p => p.AuthorName, dto.Username);
                        
                        await _postsCollection.UpdateManyAsync(filter, update);
                    }
                }

                return result.ModifiedCount > 0;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Greška: {ex.Message}");
                throw; 
            }
        }

        public string GenerateJwtToken(User user)
        {
            var jwtSecret = Environment.GetEnvironmentVariable("JWT_SECRET")!;
            var jwtExpiration = double.Parse(Environment.GetEnvironmentVariable("JWT_EXPIRATION_IN_MINUTES")!);

            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(jwtSecret);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, user.Id!),
                    new Claim(ClaimTypes.Email, user.Email),
                    new Claim(ClaimTypes.Name, user.Username),
                    new Claim(ClaimTypes.Role, user.Role)
                }),
                Expires = DateTime.UtcNow.AddMinutes(jwtExpiration),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }
    }
}