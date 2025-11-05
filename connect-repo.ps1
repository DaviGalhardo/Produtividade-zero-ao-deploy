# connect-repo.ps1
# Script para conectar a pasta local ao repositório remoto no GitHub
# Substitua se desejar. Foi gerado automaticamente com a URL informada.

$repoUrl = 'https://github.com/DaviGalhardo/Produtividade-zero-ao-deploy.git'
$cwd = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $cwd
Write-Host "Conectando a pasta: $cwd"

if (-not (Test-Path .git)) {
  Write-Host "Inicializando repositório git local..."
  git init
  git checkout -b main
} else {
  Write-Host "Repositório git já inicializado. Trocando para branch main..."
  git checkout main
}

Write-Host "Configurando remote 'origin' para: $repoUrl"
# remove origin se existir
git remote remove origin 2>$null
git remote add origin $repoUrl

Write-Host "Adicionando arquivos e criando commit (se necessário)..."
git add .
$null = git commit -m "chore: scaffold inicial do projeto" 2>$null
if ($LASTEXITCODE -ne 0) { Write-Host "Nenhum novo commit criado (possivelmente já existem commits ou nada para commitar)." }

Write-Host "Tentando push para origin/main (pode solicitar autenticação)..."
try {
  git push -u origin main
} catch {
  Write-Host "Push falhou. Verifique autenticação (SSH/Personal Access Token) ou use 'gh auth login'." 
}

Write-Host "Criando e subindo branch staging..."
if (-not (git rev-parse --verify staging 2>$null)) {
  git checkout -b staging
} else {
  git checkout staging
}
try { git push -u origin staging } catch { Write-Host "Push staging falhou. Verifique autenticação." }

Write-Host "Pronto. Se houve falhas por autenticação, rode 'gh auth login' ou configure SSH keys e repita."