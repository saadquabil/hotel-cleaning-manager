@REM Maven Wrapper script for Windows
@echo off
setlocal

set "MAVEN_PROJECTBASEDIR=%~dp0"
set "MAVEN_WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.jar"
set "MAVEN_WRAPPER_PROPERTIES=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.properties"

if exist "%MAVEN_WRAPPER_JAR%" (
    java -jar "%MAVEN_WRAPPER_JAR%" %*
    goto end
)

@REM Fallback: download and use Maven directly
set "MAVEN_HOME=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\dists\apache-maven"
if not exist "%MAVEN_HOME%" (
    set "DIST_DIR=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\dists"
    mkdir "%DIST_DIR%" 2>nul
    for /f "tokens=2 delims==" %%a in ('findstr "distributionUrl" "%MAVEN_WRAPPER_PROPERTIES%"') do set "DIST_URL=%%a"
    curl -s -o "%DIST_DIR%\maven.zip" "%DIST_URL%"
    powershell -Command "Expand-Archive -Path '%DIST_DIR%\maven.zip' -DestinationPath '%DIST_DIR%' -Force"
    for /d %%d in ("%DIST_DIR%\apache-maven-*") do rename "%%d" "apache-maven"
)

"%MAVEN_HOME%\bin\mvn.cmd" -Dmaven.multiModuleProjectDirectory="%MAVEN_PROJECTBASEDIR%" %*

:end
endlocal
