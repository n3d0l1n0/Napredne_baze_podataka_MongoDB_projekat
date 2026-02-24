using WritersApp.Services;
using WritersApp.Settings;
using DotNetEnv;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.OpenApi;

Env.Load();

var builder = WebApplication.CreateBuilder(args);

builder.Services.Configure<StoryDatabaseSettings>(options =>
{
    options.ConnectionString = Environment.GetEnvironmentVariable("MONGO_CONNECTION_STRING")!;
    options.DatabaseName = Environment.GetEnvironmentVariable("MONGO_DATABASE_NAME")!;
    options.PostsCollectionName = Environment.GetEnvironmentVariable("MONGO_POSTS_COLLECTION")!;
    options.UsersCollectionName = Environment.GetEnvironmentVariable("MONGO_USERS_COLLECTION")!;
    options.LatestPostsCappedCollectionName = Environment.GetEnvironmentVariable("MONGO_LATEST_POSTS_COLLECTION")!;
});

builder.Services.AddSingleton<PostService>();
builder.Services.AddSingleton<UserService>();

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy =>
        {
            policy.AllowAnyOrigin()
                  .AllowAnyMethod()
                  .AllowAnyHeader();
        });
});

var jwtSecret = Environment.GetEnvironmentVariable("JWT_SECRET")!;
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false; 
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(jwtSecret)),
        ValidateIssuer = false,
        ValidateAudience = false
    };
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAll"); 
app.UseAuthentication(); 
app.UseAuthorization();
app.MapControllers();

app.Run();