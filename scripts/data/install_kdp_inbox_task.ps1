[CmdletBinding()]
param(
    [Parameter(Mandatory)] [string] $DriveFolder,
    [Parameter(Mandatory)] [string] $Python,
    [Parameter(Mandatory)] [string] $Node,
    [Parameter(Mandatory)] [string] $ArtifactTool,
    [Parameter(Mandatory)] [string] $FontDir,
    [Parameter(Mandatory)] [string] $WhatsAppGroup
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path
$drive = (Resolve-Path -LiteralPath $DriveFolder).Path
foreach ($required in @($Python, $Node, $ArtifactTool, (Join-Path $FontDir 'CharisSIL-Regular.ttf'),
                        (Join-Path $FontDir 'CharisSIL-Bold.ttf'))) {
    if (!(Test-Path -LiteralPath $required -PathType Leaf)) { throw "Required file is missing: $required" }
}
$inbox = Join-Path $drive 'KDP Inbox'
$reports = Join-Path $drive 'KDP Reports'
$state = Join-Path $root 'data/kdp-inbox'
foreach ($folder in @($inbox, $reports, $state)) {
    New-Item -ItemType Directory -Path $folder -Force | Out-Null
}
$arguments = @(
    '-m', 'scripts.data.refresh_from_kdp_inbox',
    '--inbox', $inbox, '--reports', $reports, '--state', $state,
    '--node', $Node, '--artifact-tool', $ArtifactTool, '--font-dir', $FontDir,
    '--whatsapp-group', $WhatsAppGroup
)
if ($arguments | Where-Object { $_ -match '"' }) { throw 'Task arguments cannot contain a double quote.' }
$encodedArguments = ($arguments | ForEach-Object { '"' + $_ + '"' }) -join ' '
$taskName = 'Resulam KDP Inbox'
$identity = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$principal = New-ScheduledTaskPrincipal -UserId $identity -LogonType Interactive -RunLevel Limited
$action = New-ScheduledTaskAction -Execute $Python -Argument $encodedArguments -WorkingDirectory $root
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 5)
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 12)
$definition = @{
    Action = $action
    Trigger = $trigger
    Settings = $settings
    Principal = $principal
    Description = 'Process Lifetime Orders workbooks, verify the library refresh, and prepare reports for WhatsApp review.'
}
$task = New-ScheduledTask @definition
Register-ScheduledTask -TaskName $taskName -InputObject $task -Force | Out-Null
Get-ScheduledTask -TaskName $taskName | Select-Object TaskName, State
Get-ScheduledTaskInfo -TaskName $taskName | Select-Object NextRunTime, LastRunTime, LastTaskResult
