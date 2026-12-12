
Set-Location $PSScriptRoot
& "C:\Users\lenovo\anaconda3\python.exe" -m uvicorn app.main:app --host 127.0.0.1 --port 8002
