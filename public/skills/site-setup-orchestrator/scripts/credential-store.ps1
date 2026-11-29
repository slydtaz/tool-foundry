# Segurança: nenhuma credencial vem de parâmetro/argv. Set lê com Read-Host -AsSecureString,
# cifra com DPAPI CurrentUser e grava com ACL restrita; Get devolve SecureString (não imprima).
# Este arquivo é Windows-only (PowerShell 7+); não registra nem repete o valor da credencial.

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Assert-Platform {
    if (-not [System.Runtime.InteropServices.RuntimeInformation]::IsOSPlatform(
            [System.Runtime.InteropServices.OSPlatform]::Windows)) {
        throw 'DPAPI CurrentUser está disponível apenas no Windows.'
    }
    Add-Type -AssemblyName System.Security
}

function Assert-Target {
    param([Parameter(Mandatory = $true)][string] $Target)
    if ($Target -notmatch '^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$') {
        throw 'Target inválido; use letras, números, ponto, underscore ou hífen.'
    }
}

function Get-AceSidValue {
    param([Parameter(Mandatory = $true)] $Identity)
    if ($Identity -is [System.Security.Principal.SecurityIdentifier]) { return $Identity.Value }
    return $Identity.Translate([System.Security.Principal.SecurityIdentifier]).Value
}

function Set-PrivateAcl {
    param([Parameter(Mandatory = $true)][string] $Path)

    $sid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User
    $rule = [System.Security.AccessControl.FileSystemAccessRule]::new(
        $sid,
        [System.Security.AccessControl.FileSystemRights]::FullControl,
        [System.Security.AccessControl.AccessControlType]::Allow)
    $acl = Get-Acl -LiteralPath $Path
    $acl.SetAccessRuleProtection($true, $false)
    foreach ($ace in @($acl.Access)) {
        if ((Get-AceSidValue -Identity $ace.IdentityReference) -ne $sid.Value) {
            $acl.RemoveAccessRuleSpecific($ace)
        }
    }
    $acl.SetAccessRule($rule)
    Set-Acl -LiteralPath $Path -AclObject $acl
}

function Get-StorePath {
    param([Parameter(Mandatory = $true)][string] $Target)

    Assert-Platform
    Assert-Target -Target $Target
    $root = $env:LOCALAPPDATA
    if (-not $root) { throw 'LOCALAPPDATA não está definido.' }
    $dir = Join-Path $root 'site-setup-orchestrator'
    if (-not (Test-Path -LiteralPath $dir -PathType Container)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    Set-PrivateAcl -Path $dir
    return Join-Path $dir "$Target.bin"
}

function Set-SiteSetupCredential {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string] $Target,
        [switch] $Force
    )

    $path = Get-StorePath -Target $Target
    if (Test-Path -LiteralPath $path -PathType Leaf) {
        if (-not $Force) {
            throw 'Já existe credencial para este target; use -Force para substituir.'
        }
        Remove-Item -LiteralPath $path -Force
    }

    $secret = Read-Host -AsSecureString 'Valor da credencial'
    if ($secret.Length -eq 0) { throw 'Credencial vazia.' }

    $plain = $null
    $bytes = $null
    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    try {
        $plain = [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($plain)
    }
    finally {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
        $plain = $null
    }

    try {
        $protected = [System.Security.Cryptography.ProtectedData]::Protect(
            $bytes,
            $null,
            [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
        # Create the file with no sharing, apply the private ACL and only then
        # write bytes: the protected value never lands in a broadly readable file.
        $stream = [System.IO.File]::new(
            $path,
            [System.IO.FileMode]::CreateNew,
            [System.IO.FileAccess]::Write,
            [System.IO.FileShare]::None)
        try {
            Set-PrivateAcl -Path $path
            $stream.Write($protected, 0, $protected.Length)
        }
        finally {
            $stream.Dispose()
        }
    }
    finally {
        if ($null -ne $bytes) { [System.Array]::Clear($bytes, 0, $bytes.Length) }
        $protected = $null
    }
    Write-Verbose "Credencial armazenada para $Target."
}

function Get-SiteSetupCredential {
    [CmdletBinding()]
    param([Parameter(Mandatory = $true)][string] $Target)

    $path = Get-StorePath -Target $Target
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        throw 'Credencial não encontrada para este target.'
    }

    $protected = [System.IO.File]::ReadAllBytes($path)
    $bytes = [System.Security.Cryptography.ProtectedData]::Unprotect(
        $protected,
        $null,
        [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
    $plain = $null
    try {
        $plain = [System.Text.Encoding]::UTF8.GetString($bytes)
        $secure = [System.Security.SecureString]::new()
        foreach ($char in $plain.ToCharArray()) { $secure.AppendChar($char) }
        return $secure
    }
    finally {
        [System.Array]::Clear($bytes, 0, $bytes.Length)
        $plain = $null
    }
}

function Remove-SiteSetupCredential {
    [CmdletBinding()]
    param([Parameter(Mandatory = $true)][string] $Target)

    $path = Get-StorePath -Target $Target
    if (Test-Path -LiteralPath $path -PathType Leaf) {
        Remove-Item -LiteralPath $path -Force
    }
    Write-Verbose "Remoção concluída para $Target."
}
