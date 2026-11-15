$ErrorActionPreference='Stop'
# O editor e a publicação rodam com usuários Windows diferentes; exceção só neste processo e nesta pasta.
$env:GIT_CONFIG_COUNT='1'
$env:GIT_CONFIG_KEY_0='safe.directory'
$env:GIT_CONFIG_VALUE_0=$PSScriptRoot
node 'C:/Users/Angelo Gabriel/.codex/plugins/cache/openai-curated-remote/sites/1.1.6/scripts/site-workflow.mjs' --project-id appgprj_6afa270e50d48191973d377d3398df94
exit $LASTEXITCODE
