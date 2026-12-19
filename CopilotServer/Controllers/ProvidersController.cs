using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;
using System.Text.Json;

namespace CopilotServer.Controllers;

[ApiController]
[Route("api/v1/providers")]
public class ProvidersController : ControllerBase
{
    private readonly HttpClient _http = new();

    // Fetch available models from a provider's API
    [HttpGet("models")]
    public async Task<IActionResult> GetModels([FromQuery] string baseUrl, [FromQuery] string apiKey, [FromQuery] string type = "openai")
    {
        if (string.IsNullOrWhiteSpace(baseUrl))
            return BadRequest("baseUrl is required");

        try
        {
            // For OpenAI-compatible providers, GET {baseUrl}/models
            var modelsUrl = baseUrl.TrimEnd('/') + "/models";
            var req = new HttpRequestMessage(HttpMethod.Get, modelsUrl);
            if (!string.IsNullOrWhiteSpace(apiKey))
                req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);

            var res = await _http.SendAsync(req);
            if (!res.IsSuccessStatusCode)
                return StatusCode((int)res.StatusCode, new { error = $"Provider returned {res.StatusCode}" });

            var json = await res.Content.ReadAsStringAsync();
            var doc = JsonDocument.Parse(json);
            var models = new List<object>();

            // OpenAI-compatible format: { "data": [ { "id": "model-name", ... } ] }
            if (doc.RootElement.TryGetProperty("data", out var dataEl) && dataEl.ValueKind == JsonValueKind.Array)
            {
                foreach (var m in dataEl.EnumerateArray())
                {
                    var id = m.TryGetProperty("id", out var idEl) && idEl.ValueKind == JsonValueKind.String
                        ? idEl.GetString() ?? ""
                        : "";
                    if (!string.IsNullOrWhiteSpace(id))
                    {
                        models.Add(new { id, ownedBy = m.TryGetProperty("owned_by", out var ob) && ob.ValueKind == JsonValueKind.String ? ob.GetString() : "" });
                    }
                }
            }

            return Ok(new { models });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
