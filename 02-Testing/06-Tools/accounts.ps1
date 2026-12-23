param([ValidateSet('read','write','clear','setup')] [string]$Action)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Security
$dir=Join-Path $env:LOCALAPPDATA 'GitUniTesting'
$file=Join-Path $dir 'accounts.dpapi'
$utf=[System.Text.Encoding]::UTF8
$scope=[Security.Cryptography.DataProtectionScope]::CurrentUser
if($Action -eq 'read'){
 if(!(Test-Path -LiteralPath $file)){Write-Output '{}';exit}
 $bytes=[Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($file),$null,$scope)
 [Console]::Write([Convert]::ToBase64String($bytes))
 exit
}
if($Action -eq 'clear'){
 if(Test-Path -LiteralPath $file){[IO.File]::Delete($file)}
 exit
}
if($Action -eq 'setup'){
 $accounts=@{}
 foreach($role in @('user','admin')){
  $email=Read-Host "$role email"
  $secret=Read-Host "$role password" -AsSecureString
  if(!$email -or !$secret.Length){throw 'Missing sign-in information'}
  $accounts[$role]=@{email=$email.Trim();password=[Net.NetworkCredential]::new('',$secret).Password}
 }
 $bytes=$utf.GetBytes(($accounts | ConvertTo-Json -Compress))
}else{
 $bytes=[Convert]::FromBase64String([Console]::In.ReadToEnd())
}
$enc=[Security.Cryptography.ProtectedData]::Protect($bytes,$null,$scope)
[void][IO.Directory]::CreateDirectory($dir)
[IO.File]::WriteAllBytes($file,$enc)
