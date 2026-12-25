@echo off
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p = (Resolve-Path -LiteralPath '%~dp0index.html').Path; $u = ([System.Uri]::new($p)).AbsoluteUri + '?admin=1'; Start-Process $u"
endlocal
