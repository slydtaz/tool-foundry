# Segurança: nenhuma credencial vem de parâmetro, argv ou chat. A senha é gerada
# nesta máquina; BW_SESSION é lido do ambiente; apenas estado textual é devolvido.
# Windows-only (PowerShell 7+), bw CLI no PATH, cofre desbloqueado na mesma sessão.
# Uso: . .\bitwarden-vault.ps1; Set-SiteSetupBitwardenCredential -Title ... -Username ... -Url ... -Folder ... -Generate
# Sem -Commit nada é gravado; -Commit exige aprovação explícita do proprietário.

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Assert-TextoSeguro {
    param(
        [Parameter(Mandatory = $true)][string] $Value,
        [Parameter(Mandatory = $true)][string] $Name
    )
    if ($Value.Length -lt 1 -or $Value.Length -gt 200 -or $Value -match '[\r\n"]') {
        throw "$Name inválido; use 1..200 caracteres, sem quebras de linha ou aspas duplas."
    }
}

function New-SiteSetupSecret {
    # Charset sem caracteres ambíguos (0/O, 1/l/I); bytes vêm do RNG do sistema.
    $charset = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*()-_=+[]{}'
    $length = 20
    $bytes = New-Object byte[] $length
    try {
        $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
        try {
            $rng.GetBytes($bytes)
            $builder = [System.Text.StringBuilder]::new($length)
            foreach ($byte in $bytes) {
                [void]$builder.Append($charset[$byte % $charset.Length])
            }
            return $builder.ToString()
        }
        finally {
            if ($null -ne $rng) { $rng.Dispose() }
        }
    }
    finally {
        [Array]::Clear($bytes, 0, $bytes.Length)
    }
}

function Set-SiteSetupBitwardenCredential {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string] $Title,
        [Parameter(Mandatory = $true)][string] $Username,
        [Parameter(Mandatory = $true)][string] $Url,
        [Parameter(Mandatory = $true)][string] $Folder,
        [switch] $Generate,
        [switch] $Commit
    )

    Assert-TextoSeguro -Value $Title -Name 'Title'
    Assert-TextoSeguro -Value $Username -Name 'Username'
    Assert-TextoSeguro -Value $Url -Name 'Url'
    Assert-TextoSeguro -Value $Folder -Name 'Folder'
    if (-not $Url.StartsWith('https://', [StringComparison]::OrdinalIgnoreCase)) {
        throw 'Url deve começar com https://.'
    }

    if ([string]::IsNullOrWhiteSpace($env:BW_SESSION)) {
        throw 'BW_SESSION ausente; desbloqueie o cofre e tente novamente.'
    }
    if ($null -eq (Get-Command bw -ErrorAction SilentlyContinue)) {
        throw 'bw CLI não encontrado no PATH.'
    }
    if (-not $Generate) {
        throw 'Senha deve ser gerada localmente com -Generate; nenhum valor pode vir do modelo.'
    }

    Write-Verbose "Bitwarden: título=$Title; pasta=$Folder"

    # dry-run é o padrão: nenhuma chamada bw de escrita acontece sem -Commit.
    if (-not $Commit) {
        return 'dry-run: nenhum item criado'
    }

    $secret = New-SiteSetupSecret
    try {
        # reuse-before-create: reutilizar pasta existente, nunca duplicar.
        # Uma consulta que falha não pode ser lida como "não existe".
        $folderRaw = @(bw list folders --search $Folder 2>$null)
        if ($LASTEXITCODE -ne 0) { throw 'Falha ao consultar o cofre; nada foi criado.' }
        $folderList = @($folderRaw | ConvertFrom-Json)
        $folderMatch = @($folderList | Where-Object { $_ -and $_.name -ceq $Folder })
        if ($folderMatch.Count -gt 0) {
            $folderId = $folderMatch[0].id
        }
        else {
            $folderObject = [ordered]@{ name = $Folder }
            $folderJson = $folderObject | ConvertTo-Json -Compress
            $folderEncoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($folderJson))
            $folderJson = $null
            $createdRaw = $folderEncoded | bw create folder 2>$null
            $folderEncoded = $null
            if ($LASTEXITCODE -ne 0) { throw 'Falha ao criar pasta no Bitwarden.' }
            $created = $createdRaw | ConvertFrom-Json
            $folderId = $created.id
            $created = $null
        }

        $itemsRaw = @(bw list items --search $Title 2>$null)
        if ($LASTEXITCODE -ne 0) { throw 'Falha ao consultar o cofre; nada foi criado.' }
        $items = @($itemsRaw | ConvertFrom-Json)
        $existing = @($items | Where-Object {
            $_ -and $_.name -ceq $Title -and ($folderId -eq '' -or $_.folderId -eq $folderId)
        })
        if ($existing.Count -gt 0) {
            return 'já existia'
        }

        $itemObject = [ordered]@{
            type = 1
            name = $Title
            folderId = $folderId
            login = [ordered]@{
                username = $Username
                password = $secret
                uris = @([ordered]@{ value = $Url })
            }
        }
        $json = $itemObject | ConvertTo-Json -Depth 6 -Compress
        $encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json))
        $json = $null
        $itemObject = $null
        # stdin, nunca argv: base64 é reversível e argv é legível por outros processos.
        $encoded | bw create item 2>$null | Out-Null
        $encoded = $null
        if ($LASTEXITCODE -ne 0) { throw 'Falha ao criar item no Bitwarden.' }
        return 'presente'
    }
    finally {
        $secret = $null
    }
}
