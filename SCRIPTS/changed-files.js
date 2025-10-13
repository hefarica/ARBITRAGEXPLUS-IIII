const {execSync}=require('child_process');const fs=require('fs');
function sh(c){try{return execSync(c).toString().trim();}catch(e){return ''}}
let head=process.env.GITHUB_SHA||sh('git rev-parse HEAD');
let base=process.env.GITHUB_BASE_SHA||sh('git rev-parse HEAD^');
const diff=sh(`git diff --name-status ${base} ${head}`)||'';
fs.writeFileSync('changed-files.txt',diff);
console.log(diff||'No changes detected');
