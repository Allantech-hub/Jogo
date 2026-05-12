# Script de Deploy para o GitHub - Gerado automaticamente

Write-Host "Iniciando processo de configuração do repositório remoto..." -ForegroundColor Cyan

# Define a branch principal como 'main' (padrão atual do GitHub)
git branch -M main

# Configura o repositório remoto
git remote add origin https://github.com/Allantech-hub/Jogo.git
if ($LASTEXITCODE -ne 0) {
    Write-Host "Remote 'origin' já configurado. Atualizando URL por segurança..." -ForegroundColor Yellow
    git remote set-url origin https://github.com/Allantech-hub/Jogo.git
}

Write-Host "Enviando (pushing) os arquivos do jogo para o GitHub..." -ForegroundColor Cyan
Write-Host "Nota: Se for a primeira vez, uma janela pode aparecer pedindo seu login do GitHub." -ForegroundColor Yellow

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "Deploy concluído com sucesso! O repositório está no ar! 🚀" -ForegroundColor Green
} else {
    Write-Host "Aviso: Houve um erro durante o comando push. Verifique se o repositório foi criado corretamente na sua conta do GitHub." -ForegroundColor Red
}

Write-Host "Pressione qualquer tecla para sair..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
