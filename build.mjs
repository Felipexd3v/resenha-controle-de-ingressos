import fs from 'node:fs'
import {randomBytes,pbkdf2Sync,createCipheriv} from 'node:crypto'
import assert from 'node:assert/strict'
const input=fs.readFileSync(process.argv[2],'utf8').split('Chat,')[0]
// Read each ticket up to the next ticket header.
const data=input.trim().split(/\n\s*(?=\d{3} - )/).slice(1).map((block,i)=>{
  const [line,doc='',...extra]=block.trim().split(/\r?\n/)
  const id=line.slice(0,3)
  assert.equal(id,String(i+1).padStart(3,'0'))
  assert.equal(extra.length,0)
  return [id,line.slice(6).trim(),doc.trim()]
})
assert.equal(data.length,162)
const seen=new Map()
for(const [id,name,doc] of data){
 const digits=doc.replace(/\D/g,'')
 if(!digits) console.log(id,'sem documento')
 else {
 if(seen.has(digits)) console.log('repetido',seen.get(digits),id)
 seen.set(digits,id)
 if(digits.length===11){
 for(const n of [9,10]){
 const v=Array.from(digits.slice(0,n)).reduce((v,d,i)=>v+d*(n+1-i),0)*10%11%10
 if(v!==Number(digits[n])){console.log(id,'conferir CPF');break}
 }
 }else if(digits.length!==8) console.log(id,digits.length,'dígitos')
 }
}
const path='.local/senha.txt'
if(!fs.existsSync(path)) fs.writeFileSync(path,randomBytes(12).toString('hex').match(/..../g).join('-'),{mode:0o600})
const password=fs.readFileSync(path,'utf8').trim()
const salt=randomBytes(16),iv=randomBytes(12)
const key=pbkdf2Sync(password,salt,600000,32,'sha256')
const aes=createCipheriv('aes-256-gcm',key,iv)
const payload=Buffer.concat([salt,iv,aes.update(JSON.stringify(data)),aes.final(),aes.getAuthTag()]).toString('base64')
fs.writeFileSync('.local/Resenha.html',fs.readFileSync('index.html','utf8').replace('PAYLOAD',payload),{mode:0o600})
console.log(data.length,'ingressos')
