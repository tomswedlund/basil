using Microsoft.AspNetCore.Mvc;
using CopilotServer.Services;

namespace CopilotServer.Controllers;

[ApiController]
[Route("api/v1/auth")]
public class AuthController : ControllerBase
{
    private readonly IGitHubAuthService _gitHubAuth;

    public AuthController(IGitHubAuthService gitHubAuth)
    {
        _gitHubAuth = gitHubAuth;
    }

    // Start the device flow — returns the user code + verification URI from copilot login
    [HttpGet("github/device")]
    public async Task<IActionResult> StartDeviceFlow()
    {
        var response = await _gitHubAuth.RequestDeviceCodeAsync();
        if (response == null)
            return StatusCode(500, new { error = "Failed to start device flow" });

        return Ok(new
        {
            deviceCode = response.DeviceCode,
            userCode = response.UserCode,
            verificationUri = response.VerificationUri,
            expiresIn = response.ExpiresIn,
            interval = response.Interval
        });
    }

    // Poll for login status — the copilot login process blocks until the user authorizes
    [HttpPost("github/poll")]
    public async Task<IActionResult> PollToken([FromBody] PollRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.DeviceCode))
            return BadRequest("DeviceCode is required");

        // Check if the login process has completed
        var success = await _gitHubAuth.WaitForLoginAsync(request.DeviceCode);
        if (success)
            return Ok(new { status = "success" });

        // If not done yet, return pending
        return Ok(new { status = "pending", error = "authorization_pending" });
    }

    // Check if authenticated
    [HttpGet("github/status")]
    public IActionResult GetStatus()
    {
        var token = _gitHubAuth.GetStoredToken();
        var username = token != null ? _gitHubAuth.GetUsername() : null;
        return Ok(new { authenticated = token != null, username });
    }

    // Log out
    [HttpPost("github/logout")]
    public IActionResult Logout()
    {
        _gitHubAuth.ClearToken();
        return Ok(new { status = "logged_out" });
    }
}

public record PollRequest(string DeviceCode, int? Interval);
