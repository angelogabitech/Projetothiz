$ErrorActionPreference='Stop'
$base=Join-Path $PSScriptRoot 'analise'
$edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
$cases=@(
 @{name='inicio-desktop';size='1440,1000';hash=''},
 @{name='inicio-mobile';size='390,844';hash=''},
 @{name='bolsas-mobile';size='390,844';hash='#page-1'},
 @{name='contato-mobile';size='390,844';hash='#page-5'}
)
foreach ($case in $cases) {
 $thizProfile=Join-Path $base ('perfil-v2-'+$case.name)
 $shot=Join-Path $base ($case.name+'.png')
 $arguments=@('--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--hide-scrollbars','--virtual-time-budget=8000',('--user-data-dir="'+$thizProfile+'"'),('--window-size='+$case.size),('--screenshot="'+$shot+'"'),('https://thizcreativestudio.my.canva.site/'+$case.hash))
 $proc=Start-Process -FilePath $edge -ArgumentList $arguments -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $base ($case.name+'.stdout.log')) -RedirectStandardError (Join-Path $base ($case.name+'.stderr.log'))
 if (-not $proc.WaitForExit(20000)) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
 if (Test-Path -LiteralPath $shot) { Get-Item -LiteralPath $shot | Select-Object Name,Length } else { Write-Output ('Captura ausente: '+$case.name) }
}
