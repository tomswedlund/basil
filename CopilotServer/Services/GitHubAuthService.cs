using System.Diagnostics;
using System.Text.RegularExpressions;

namespace CopilotServer.Services;

public interface IGitHubAuthService
{
    Task<DeviceCodeResponse?> RequestDeviceCodeAsync();
    Task<bool> IsAuthenticatedAsync();
    Task<bool> WaitForLoginAsync(string deviceCode);
    string? GetStoredToken();
    string? GetUsername();
    void ClearToken();
}

public class GitHubAuthService : IGitHubAuthService
{
    private Process? _loginProcess;
    private string? _storedToken;

    public async Task<DeviceCodeResponse?> RequestDeviceCodeAsync()
    {
        try
        {
            // Use the copilot binary's built-in OAuth device flow — no app registration needed
            var psi = new ProcessStartInfo
            {
                FileName = "/usr/bin/gh",
                Arguments = "auth login --hostname github.com --git-protocol https --insecure-storage",
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                CreateNoWindow = true
            };
            // Override COPILOT_OFFLINE so the login command can reach GitHub
            psi.Environment["COPILOT_OFFLINE"] = "false";

            _loginProcess = new Process { StartInfo = psi };
            _loginProcess.Start();

            // gh auth login writes the device code to stderr. Read stderr first with a short timeout.
            using var readCts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
            var output = "";
            try
            {
                while (!readCts.Token.IsCancellationRequested)
                {
                    var line = await _loginProcess.StandardError.ReadLineAsync(readCts.Token);
                    if (line == null) break;
                    output += line + "\n";
                    if (line.Contains("one-time code")) break;
                }
            }
            catch (OperationCanceledException) { }

            // If not found in stderr, try stdout
            if (string.IsNullOrWhiteSpace(output) || !output.Contains("one-time code"))
            {
                try
                {
                    while (!readCts.Token.IsCancellationRequested)
                    {
                        var line = await _loginProcess.StandardOutput.ReadLineAsync(readCts.Token);
                        if (line == null) break;
                        output += line + "\n";
                        if (line.Contains("one-time code")) break;
                    }
                }
                catch (OperationCanceledException) { }
            }

            // Start background drainers so the process doesn't block on a full output pipe.
            // The copilot login process writes "Waiting for authorization..." and "Login successful"
            // after the initial code — if nobody reads these, the pipe buffer fills and the process hangs.
            _ = Task.Run(async () =>
            {
                try { while (!_loginProcess.HasExited) { var l = await _loginProcess.StandardOutput.ReadLineAsync(); if (l == null) break; Console.WriteLine($"[github-login] {l}"); } } catch { }
            });
            _ = Task.Run(async () =>
            {
                try { while (!_loginProcess.HasExited) { var l = await _loginProcess.StandardError.ReadLineAsync(); if (l == null) break; Console.WriteLine($"[github-login:err] {l}"); } } catch { }
            });

            if (string.IsNullOrWhiteSpace(output)) return null;

            // Parse gh output: "First copy your one-time code: C260-26C7"
            // and "Open this URL to continue in your web browser: https://github.com/login/device"
            var codeMatch = Regex.Match(output, @"one-time code: (\S+)");
            var uriMatch = Regex.Match(output, @"web browser: (\S+)");

            if (!codeMatch.Success)
            {
                Console.WriteLine($"[github-auth] could not parse device code from: {output}");
                return null;
            }

            return new DeviceCodeResponse(
                codeMatch.Groups[1].Value,
                codeMatch.Groups[1].Value,
                uriMatch.Success ? uriMatch.Groups[1].Value : "https://github.com/login/device",
                900,
                5
            );
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[github-auth] device code error: {ex.Message}");
            return null;
        }
    }

    public Task<bool> WaitForLoginAsync(string deviceCode)
    {
        // Check if the gh login process has exited. If it has, verify via gh auth status.
        if (_loginProcess == null) return Task.FromResult(false);
        try
        {
            if (_loginProcess.HasExited)
            {
                // Login process finished — check if auth actually succeeded
                return IsAuthenticatedAsync();
            }
            // Still running = still waiting for authorization
            return Task.FromResult(false);
        }
        catch
        {
            return Task.FromResult(false);
        }
    }

    public Task<bool> IsAuthenticatedAsync()
    {
        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = "/usr/bin/gh",
                Arguments = "auth status",
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                CreateNoWindow = true
            };
            using var proc = Process.Start(psi);
            proc?.WaitForExit(5000);
            var isAuth = proc?.ExitCode == 0;
            return Task.FromResult(isAuth == true);
        }
        catch
        {
            return Task.FromResult(false);
        }
    }

    public string? GetStoredToken()
    {
        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = "/usr/bin/gh",
                Arguments = "auth token",
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                CreateNoWindow = true
            };
            using var proc = Process.Start(psi);
            if (proc == null) return null;
            var token = proc.StandardOutput.ReadToEnd().Trim();
            proc.WaitForExit(5000);
            return proc.ExitCode == 0 && !string.IsNullOrWhiteSpace(token) ? token : null;
        }
        catch
        {
            return null;
        }
    }

    public string? GetUsername()
    {
        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = "/usr/bin/gh",
                Arguments = "api user --jq .login",
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                CreateNoWindow = true
            };
            using var proc = Process.Start(psi);
            if (proc == null) return null;
            var username = proc.StandardOutput.ReadToEnd().Trim();
            proc.WaitForExit(5000);
            return proc.ExitCode == 0 && !string.IsNullOrWhiteSpace(username) ? username : null;
        }
        catch
        {
            return null;
        }
    }

    public void ClearToken()
    {
        _storedToken = null;
        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = "/usr/bin/gh",
                Arguments = "auth logout --hostname github.com",
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                CreateNoWindow = true
            };
            using var proc = Process.Start(psi);
            proc?.WaitForExit(5000);
        }
        catch { }
    }
}

public record DeviceCodeResponse(string DeviceCode, string UserCode, string VerificationUri, int ExpiresIn, int Interval);
