$ErrorActionPreference = "Stop"

$MavenVersion = "3.9.12"
$MavenUrl = "https://dlcdn.apache.org/maven/maven-3/$MavenVersion/binaries/apache-maven-$MavenVersion-bin.zip"
$ToolsDir = Join-Path $PSScriptRoot "..\tools"
$MavenInstallDir = Join-Path $ToolsDir "maven"
$MavenBin = Join-Path $MavenInstallDir "apache-maven-$MavenVersion\bin"

# Ensure tools directory exists
if (-not (Test-Path $ToolsDir)) {
    New-Item -ItemType Directory -Path $ToolsDir | Out-Null
}

# Check if Maven is already installed locally
if (-not (Test-Path $MavenBin)) {
    Write-Host "Maven not found locally. Downloading Maven $MavenVersion..."
    $ZipPath = Join-Path $ToolsDir "maven.zip"
    
    Invoke-WebRequest -Uri $MavenUrl -OutFile $ZipPath
    
    Write-Host "Extracting Maven..."
    Expand-Archive -Path $ZipPath -DestinationPath $MavenInstallDir -Force
    
    Remove-Item $ZipPath
    Write-Host "Maven installed to $MavenInstallDir"
} else {
    Write-Host "Maven found locally at $MavenInstallDir"
}

# Add Maven to PATH for this session
$env:Path = "$MavenBin;$env:Path"

# Verify Maven
mvn -version

# Run Backend
Write-Host "Starting Backend..."
mvn spring-boot:run
