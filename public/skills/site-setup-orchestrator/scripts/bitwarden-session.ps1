# Cache local do token de sessao do Bitwarden (nunca da senha mestre).
# Windows-only (PowerShell 7+). Funcoes dot-sourced por bitwarden-list.ps1.
# Invocacao direta com -Clear remove o cache e imprime apenas SESSION_CACHE_CLEARED.

param([switch] $Clear)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Security

$script:SessionTtlMinutes = 30
if (-not (Get-Variable -Name SessionCachePath -Scope Script -ErrorAction SilentlyContinue) -or
    [string]::IsNullOrWhiteSpace([string]$script:SessionCachePath)) {
    $configured = $env:SITESETUP_SESSION_CACHE_PATH
    if ([string]::IsNullOrWhiteSpace($configured)) {
        $root = $env:LOCALAPPDATA
        if ([string]::IsNullOrWhiteSpace($root)) { throw 'localappdata_missing' }
        $configured = Join-Path (Join-Path $root 'site-setup-orchestrator') 'bw-session.bin'
    }
    $script:SessionCachePath = $configured
}

function Set-SessionPrivateAcl {
    param([Parameter(Mandatory = $true)][string] $Path)
    if (-not (Test-Path -LiteralPath $Path)) { return }
    $sid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User
    $rule = [System.Security.AccessControl.FileSystemAccessRule]::new(
        $sid,
        [System.Security.AccessControl.FileSystemRights]::FullControl,
        [System.Security.AccessControl.AccessControlType]::Allow)
    # Substitui a DACL inteira: ACEs órfãs não traduzem e não podem ser
    # removidas com RemoveAccessRuleSpecific nesta máquina.
    $isDir = (Get-Item -LiteralPath $Path).PSIsContainer
    $security = if ($isDir) {
        [System.Security.AccessControl.DirectorySecurity]::new()
    } else {
        [System.Security.AccessControl.FileSecurity]::new()
    }
    try { $security.SetOwner($sid) } catch { }
    $security.SetAccessRule($rule)
    Set-Acl -LiteralPath $Path -AclObject $security
}

function Set-CachedBitwardenSession {
    # O token vem somente do ambiente local, preenchido pelo unlock desta sessao.
    $token = $env:BW_SESSION
    if ([string]::IsNullOrWhiteSpace($token)) { throw 'no_session' }
    $payload = @{
        token = $token
        issuedAt = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
    } | ConvertTo-Json -Compress
    $bytes = [Text.Encoding]::UTF8.GetBytes($payload)
    try {
        $protected = [System.Security.Cryptography.ProtectedData]::Protect(
            $bytes, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
        $path = $script:SessionCachePath
        $dir = Split-Path $path -Parent
        if (-not [string]::IsNullOrWhiteSpace($dir) -and -not (Test-Path -LiteralPath $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
        # O diretório pode ser compartilhado com outros arquivos da skill:
        # a ACL restrita é aplicada somente ao arquivo do token.
        $stream = [IO.FileStream]::new($path, [IO.FileMode]::Create, [IO.FileAccess]::Write, [IO.FileShare]::None)
        try {
            Set-SessionPrivateAcl -Path $path
            $stream.Write($protected, 0, $protected.Length)
        } finally {
            $stream.Dispose()
        }
    } finally {
        if ($null -ne $bytes) { [Array]::Clear($bytes, 0, $bytes.Length) }
        $protected = $null
        $payload = $null
        $token = $null
    }
}

function Get-CachedBitwardenSession {
    param([int] $MaxAgeMinutes = $script:SessionTtlMinutes)
    $path = $script:SessionCachePath
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { return '' }
    $bytes = $null
    try {
        $protected = [IO.File]::ReadAllBytes($path)
        $bytes = [System.Security.Cryptography.ProtectedData]::Unprotect(
            $protected, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
        $payload = [Text.Encoding]::UTF8.GetString($bytes) | ConvertFrom-Json
        $age = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() - [long]$payload.issuedAt
        if ($MaxAgeMinutes -lt 0 -or $age -lt 0 -or $age -gt ($MaxAgeMinutes * 60000) -or
            [string]::IsNullOrWhiteSpace([string]$payload.token)) {
            Remove-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
            return ''
        }
        return [string]$payload.token
    } catch {
        Remove-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
        return ''
    } finally {
        if ($null -ne $bytes) { [Array]::Clear($bytes, 0, $bytes.Length) }
        $protected = $null
        $payload = $null
    }
}

function Clear-CachedBitwardenSession {
    Remove-Item -LiteralPath $script:SessionCachePath -Force -ErrorAction SilentlyContinue
}

if ($Clear) {
    Clear-CachedBitwardenSession
    Write-Output 'SESSION_CACHE_CLEARED'
    return
}
