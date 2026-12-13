import { readFileSync, writeFileSync } from 'node:fs';
const tag=process.env.GITHUB_REF_NAME||'';
const version=tag.replace(/^app-(?:prod-)?v/,'');
if(!/^\d+\.\d+\.\d+(?:[+-][0-9A-Za-z.-]+)?$/.test(version))throw new Error('Use app-vX.Y.Z or app-prod-vX.Y.Z release tags.');
const path=new URL('../app.json',import.meta.url),config=JSON.parse(readFileSync(path,'utf8'));
config.expo.version=version;
writeFileSync(path,`${JSON.stringify(config,null,2)}\n`);
console.log(`Set Vishwakarma Orders version to ${version} from release tag.`);
