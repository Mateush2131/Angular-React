using System.Collections.Concurrent;
using Microsoft.AspNetCore.Http.Features;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 6 * 1024 * 1024;
});

var app = builder.Build();

var uploadsPath = Path.Combine(app.Environment.ContentRootPath, "uploads");
Directory.CreateDirectory(uploadsPath);

var files = new ConcurrentDictionary<Guid, StoredFile>();
const long maxFileSize = 5 * 1024 * 1024;

app.UseSwagger();
app.UseSwaggerUI();

app.MapGet("/", () => Results.Redirect("/swagger"));

app.MapPost("/api/files", async (HttpRequest request) =>
{
    if (!request.HasFormContentType)
    {
        return Results.BadRequest(new { error = "Ожидается multipart/form-data." });
    }

    var form = await request.ReadFormAsync();
    var file = form.Files.GetFile("file");

    if (file is null)
    {
        return Results.BadRequest(new { error = "Файл не выбран." });
    }

    if (file.Length == 0)
    {
        return Results.BadRequest(new { error = "Файл пустой." });
    }

    if (file.Length > maxFileSize)
    {
        return Results.BadRequest(new { error = "Размер файла не должен превышать 5 МБ." });
    }

    var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
    var allowedExtensions = new[] { ".jpg", ".png", ".pdf" };

    if (!allowedExtensions.Contains(extension))
    {
        return Results.BadRequest(new { error = "Разрешены только файлы JPG, PNG и PDF." });
    }

    var id = Guid.NewGuid();
    var storedName = id + extension;
    var filePath = Path.Combine(uploadsPath, storedName);

    await using (var stream = new FileStream(filePath, FileMode.CreateNew))
    {
        await file.CopyToAsync(stream);
    }

    var item = new StoredFile(
        id,
        Path.GetFileName(file.FileName),
        file.Length,
        storedName,
        GetContentType(extension)
    );

    files[id] = item;

    return Results.Created($"/api/files/{id}", new
    {
        item.Id,
        item.FileName,
        item.Size
    });
})
.DisableAntiforgery()
.WithMetadata(new Microsoft.AspNetCore.Mvc.RequestSizeLimitAttribute(6 * 1024 * 1024))
.Produces(StatusCodes.Status201Created)
.Produces(StatusCodes.Status400BadRequest);

app.MapGet("/api/files", () =>
{
    var result = files.Values
        .OrderByDescending(file => file.Id)
        .Select(file => new
        {
            file.Id,
            file.FileName,
            file.Size
        });

    return Results.Ok(result);
});

app.MapGet("/api/files/{id:guid}", (Guid id) =>
{
    if (!files.TryGetValue(id, out var item))
    {
        return Results.NotFound(new { error = "Файл не найден." });
    }

    var filePath = Path.Combine(uploadsPath, item.StoredName);

    if (!File.Exists(filePath))
    {
        return Results.NotFound(new { error = "Файл не найден на диске." });
    }

    return Results.File(filePath, item.ContentType, item.FileName);
});

app.Run();

static string GetContentType(string extension)
{
    return extension switch
    {
        ".jpg" => "image/jpeg",
        ".png" => "image/png",
        ".pdf" => "application/pdf",
        _ => "application/octet-stream"
    };
}

record StoredFile(Guid Id, string FileName, long Size, string StoredName, string ContentType);
