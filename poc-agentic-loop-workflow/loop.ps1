
[CmdletBinding(DefaultParameterSetName = 'New')]
param(
    [Parameter(Mandatory, ParameterSetName = 'New')]
    [switch]$New,

    [Parameter(Mandatory, ParameterSetName = 'Existing')]
    [switch]$Existing,

    [Parameter(Mandatory, ParameterSetName = 'Existing')]
    [Guid]$SessionId,

    [Parameter()]
    [string]$Model,

    [Parameter()]
    [ValidateSet('minimal', 'low', 'medium', 'high', 'xhigh')]
    [string]$ReasoningEffort
)

$ErrorActionPreference = 'Stop'

# Configuration
$intervalSeconds = 1800
$promptFile = Join-Path $PSScriptRoot 'PROMPT.md'
$threadId = $null
$iteration = 0

# Validate Codex installation
if (-not (Get-Command codex -ErrorAction SilentlyContinue)) {
    throw 'Codex CLI was not found in PATH.'
}

# Build Codex arguments
$codexArgs = @('--skip-git-repo-check')

if ($Model) {
    $codexArgs += @('--model', $Model)
}

if ($ReasoningEffort) {
    $codexArgs += @('--effort', $ReasoningEffort)
}

# Initialize session
if ($Existing) {
    $threadId = $SessionId.ToString()
} else {
    if (-not (Test-Path -LiteralPath $promptFile -PathType Leaf)) {
        throw "PROMPT.md not found: $promptFile"
    }

    $initialPrompt = Get-Content `
        -LiteralPath $promptFile `
        -Raw `
        -Encoding UTF8

    if ([string]::IsNullOrWhiteSpace($initialPrompt)) {
        throw 'PROMPT.md is empty.'
    }
}

# Display configuration
Write-Host '========================================' -ForegroundColor Cyan
Write-Host '          CODEX SESSION LOOP' -ForegroundColor Cyan
Write-Host '========================================' -ForegroundColor Cyan
Write-Host "Mode       : $($PSCmdlet.ParameterSetName)"
Write-Host "Working dir: $(Get-Location)"
Write-Host "Model      : $(if ($Model) { $Model } else { 'Default' })"
Write-Host "Reasoning  : $(if ($ReasoningEffort) { $ReasoningEffort } else { 'Default' })"
Write-Host 'Interval   : 30 minutes after each run'
Write-Host 'Press Ctrl+C to stop.'

# Main execution loop
while ($true) {
    $iteration++

    Write-Host "`n----------------------------------------" -ForegroundColor Cyan
    Write-Host "Iteration #$iteration"
    Write-Host "Time: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    Write-Host '----------------------------------------' -ForegroundColor Cyan

    if (-not $threadId) {
        # Start a new session
        Write-Host "Starting new session using $promptFile"

        $capturedId = $null

        $initialPrompt | & codex exec @codexArgs --json - |
            ForEach-Object {
                $line = $_

                Write-Host $line

                try {
                    $event = $line | ConvertFrom-Json -ErrorAction Stop
                } catch {
                    $event = $null
                }

                if (
                    $event -and
                    $event.type -eq 'thread.started' -and
                    $event.thread_id
                ) {
                    $capturedId = [string]$event.thread_id

                    Write-Host "Session ID: $capturedId" `
                        -ForegroundColor Green
                }
            }

        $exitCode = $LASTEXITCODE

        if (-not $capturedId) {
            throw 'No session ID captured. Stopping to avoid creating duplicate sessions.'
        }

        $threadId = $capturedId

    } else {
        # Resume the existing session
        Write-Host "Session ID: $threadId"
        Write-Host 'Prompt: Continue'

        & codex exec resume @codexArgs $threadId 'Continue'

        $exitCode = $LASTEXITCODE
    }

    # Handle execution result
    if ($exitCode -ne 0) {
        Write-Warning "Codex exited with code $exitCode."
        Write-Warning 'The same session will be resumed on the next iteration.'
    } else {
        Write-Host 'Iteration completed successfully.' -ForegroundColor Green
    }

    # Wait before the next iteration
    $nextRun = (Get-Date).AddSeconds($intervalSeconds)

    Write-Host "Next run: $($nextRun.ToString('yyyy-MM-dd HH:mm:ss'))" `
        -ForegroundColor Yellow

    Write-Host 'Waiting 30 minutes...' -ForegroundColor DarkGray

    Start-Sleep -Seconds $intervalSeconds
}
