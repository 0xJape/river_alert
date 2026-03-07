' RiverAlert System Launcher (Hidden Console Version)
' Double-click this file to start RiverAlert without showing console windows

Set WshShell = CreateObject("WScript.Shell")
Set objFSO = CreateObject("Scripting.FileSystemObject")

' Get the directory where this script is located
strScriptPath = objFSO.GetParentFolderName(WScript.ScriptFullName)

' Check if server exists
If Not objFSO.FileExists(strScriptPath & "\server\index.js") Then
    MsgBox "Error: Cannot find server files!" & vbCrLf & vbCrLf & _
           "Please make sure you're running this from the riveralert folder.", _
           vbCritical, "RiverAlert Launcher"
    WScript.Quit
End If

' Show starting message
MsgBox "Starting RiverAlert System..." & vbCrLf & vbCrLf & _
       "The dashboard will open in your browser shortly." & vbCrLf & vbCrLf & _
       "Note: The system runs in the background." & vbCrLf & _
       "To stop it, use Task Manager to end node.exe processes.", _
       vbInformation, "RiverAlert Launcher"

' Check and install dependencies if needed
If Not objFSO.FolderExists(strScriptPath & "\server\node_modules") Then
    WshShell.Run "cmd /c cd /d """ & strScriptPath & "\server"" && npm install", 1, True
End If

If Not objFSO.FolderExists(strScriptPath & "\client\node_modules") Then
    WshShell.Run "cmd /c cd /d """ & strScriptPath & "\client"" && npm install", 1, True
End If

' Start the server (hidden window)
WshShell.Run "cmd /c cd /d """ & strScriptPath & "\server"" && node --experimental-sqlite index.js", 0, False

' Wait for server to initialize
WScript.Sleep 3000

' Start the client (hidden window)
WshShell.Run "cmd /c cd /d """ & strScriptPath & "\client"" && npm run dev", 0, False

' Wait for Vite to start
WScript.Sleep 5000

' Open browser
WshShell.Run "http://localhost:5173", 1, False

' Show completion message
MsgBox "RiverAlert is now running!" & vbCrLf & vbCrLf & _
       "Dashboard: http://localhost:5173" & vbCrLf & _
       "Server API: http://localhost:3000" & vbCrLf & vbCrLf & _
       "To stop the system:" & vbCrLf & _
       "1. Open Task Manager (Ctrl+Shift+Esc)" & vbCrLf & _
       "2. Find and end all 'node.exe' processes" & vbCrLf & vbCrLf & _
       "Or double-click STOP_RIVERALERT.bat", _
       vbInformation, "RiverAlert System"
