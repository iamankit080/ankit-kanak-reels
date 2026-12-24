# Speaks each line of a JSON list with an offline Windows voice: [{file, voice, ssml}]
param([string]$List)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$asOp = ([System.WindowsRuntimeSystemExtensions].GetMethods() | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$items = [IO.File]::ReadAllText($List) | ConvertFrom-Json
foreach ($i in $items) {
  $s.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | ? { $_.DisplayName -like "*$($i.voice)*" } | select -First 1
  $t = $asOp.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null, @($s.SynthesizeSsmlToStreamAsync($i.ssml))); $t.Wait()
  $in = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($t.Result); $o = [IO.File]::Create($i.file); $in.CopyTo($o); $o.Close(); "$($i.file) $($s.Voice.DisplayName) $($in.Length)"
}
