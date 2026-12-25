import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const scripts=['terrain','kingdom','actors','adventure','interface','scenery','cinematography','simulation']
// Parse the entire source set before replacing any part of the browser build.
const output=scripts.map(name=>{
  const source='src/'+name+'.ts'
  return [name,stripTypeScriptTypes(readFileSync(source,'utf8'))]
})
for(const [name,code] of output)writeFileSync('game/'+name+'.js',code)
