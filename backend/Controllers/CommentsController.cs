using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using WritersApp.Models;
using WritersApp.Services;

namespace WritersApp.Controllers
{
    [ApiController]
    [Route("api/posts")]
    public class CommentsController : ControllerBase
    {
        private readonly PostService _postService;

        public CommentsController(PostService postService) => _postService = postService;

        [HttpPost("{id}/comments")]
        [Authorize] 
        public async Task<IActionResult> AddComment(string id, [FromBody] CommentUpdateDto dto) 
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userName = User.FindFirstValue(ClaimTypes.Name) ?? User.FindFirstValue(ClaimTypes.Email);

            if (userId == null) return Unauthorized();

            var newComment = new Comment
            {
                Id = ObjectId.GenerateNewId().ToString(), 
                UserId = userId,     
                AuthorName = userName ?? "Nepoznati Pisac",
                Text = dto.Text, 
                CreatedAt = DateTime.UtcNow
            };

            await _postService.AddCommentAsync(id, newComment);

            return Ok();
        }

        [HttpPut("{postId}/comments/{commentId}")]
        [Authorize]
        public async Task<IActionResult> EditComment(string postId, string commentId, [FromBody] CommentUpdateDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var success = await _postService.UpdateCommentAsync(postId, commentId, userId, dto.Text);
            if (!success) return BadRequest("Nije moguće izmeniti komentar.");
            
            return Ok();
        }

        [HttpDelete("{postId}/comments/{commentId}")]
        [Authorize]
        public async Task<IActionResult> DeleteComment(string postId, string commentId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var success = await _postService.DeleteCommentAsync(postId, commentId, userId);
            if (!success) return BadRequest("Nije moguće obrisati komentar.");
            
            return Ok();
        }

    }
    public class CommentUpdateDto
    {
        public string Text { get; set; } = null!;
    }
}