using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WritersApp.Models;
using WritersApp.Services;

namespace WritersApp.Controllers
{
    [ApiController]
    [Route("api/Posts")]
    public class PostsController : ControllerBase
    {
        private readonly PostService _postService;

        public PostsController(PostService postService)
        {
            _postService = postService;
        }

        [HttpGet("tag/{tag}")]
        public async Task<ActionResult<List<Post>>> GetByTag(string tag)
        {
            var posts = await _postService.GetByTagAsync(tag);
            
            if (posts == null || !posts.Any())
            {
                return Ok(new List<Post>()); 
            }
            
            return Ok(posts);
        }
        [HttpGet]
        public async Task<List<Post>> Get() => await _postService.GetAllAsync();

        [HttpGet("feed")]
        [Authorize]
        public async Task<IActionResult> GetFeed()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var feed = await _postService.GetLatestFeedAsync(userId);
            return Ok(feed);
        }

        [HttpGet("search")]
        public async Task<List<Post>> Search([FromQuery] string q) => await _postService.SearchAsync(q);

        [HttpPost]
        [Authorize] 
        public async Task<IActionResult> Post(Post newPost)
        {
           var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
           var userName = User.FindFirstValue(ClaimTypes.Name) ?? User.FindFirstValue(ClaimTypes.Email);

            if (userId == null) return Unauthorized();

            newPost.AuthorId = userId;
            newPost.AuthorName = newPost.IsAnonymous ? "Anonimno" : (userName ?? "Nepoznati Pisac");
            newPost.CreatedAt = DateTime.UtcNow;

            await _postService.CreateAsync(newPost);
            return CreatedAtAction(nameof(Get), new { id = newPost.Id }, newPost);
        }

        [HttpPut("{id}")]
        [Authorize]
        public async Task<IActionResult> Update(string id, [FromBody] Post postUpdates)
        {
            var success = await _postService.UpdatePostAsync(id, postUpdates);
            
            if (!success) return NotFound("Zapis nije pronađen u hronici.");
            
            return Ok();
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> Delete(string id)
        {
            var post = await _postService.GetByIdAsync(id);
            if (post is null) return NotFound();

            var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (post.AuthorId != currentUserId) 
            {
                return Forbid("Nemate pravo da obrišete tuđu priču.");
            }

            await _postService.RemoveAsync(id);
            return NoContent();
        }

       [HttpPatch("like/{id}")]
       [Authorize]
        public async Task<IActionResult> LikePost(string id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            await _postService.ToggleLikeAsync(id, userId);
            return NoContent();
        }
    }
}