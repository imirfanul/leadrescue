import type {Summary} from './plans'
export type Dataset={file:string;headers:string[];rows:string[][];column:number}
export type Result={report:Summary; missing:string[]; matched:string[]; sample:boolean}

// Quoted commas, embedded newlines, optional UTF-8 BOM and common spreadsheet delimiters.
export function readCSV(text:string,file:string): Dataset{
  const content=text.replace(/^\uFEFF/,'')
  if(!content.trim())throw new Error('This file is empty.')
  if(content.includes('\0'))throw new Error('Save this spreadsheet as a UTF-8 CSV file.')
  const header=content.split(/[\r\n]/,1)[0].replace(/"([^"]|"")*"/g,'')
  const sep=[',',';','\t'].sort((a,b)=>header.split(b).length-header.split(a).length)[0]
  const rows:string[][]=[]
  let quoted=false, cell='', row:string[]=[]
  for(let i=0;i<=content.length;i++){
    const ch=content[i]
    if(quoted){
      if(ch==='"' && content[i+1]==='"'){cell+='"';i++}
      else if(ch==='"')quoted=false
      else if(ch===undefined)throw new Error('An unclosed quote was found. Check the CSV and try again.')
      else cell+=ch
      continue
    }
    if(ch==='"' && cell===''){quoted=true;continue}
    if(ch===sep||ch==='\n'||ch==='\r'||ch===undefined){
      row.push(cell.trim());cell=''
      if(row.length>500)throw new Error('Use an export with no more than 500 columns.')
      if(ch!==sep){
        if(row.some(Boolean))rows.push(row)
        if(ch==='\r'&&content[i+1]==='\n')i++
        row=[]
      }
      continue
    }
    cell+=ch
  }
  const headers=rows.shift() || []
  if(!rows.length || !headers.length)throw new Error('Include a header row and at least one data row.')
  if(rows.length>100000)throw new Error('Split this export into files of up to 100,000 rows.')
  const clean=headers.map(h=>h.toLowerCase().replace(/[^a-z0-9]/g,''))
  const main=clean.findIndex(h=>h==='email'||h==='emailaddress')
  const column=main>=0?main:clean.findIndex(h=>h.includes('email'))
  return {file,headers,rows,column}
}

const normalize=(r:string[],col:number)=>{
  const email=(r[col]||'').trim().toLowerCase()
  return /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)&&email.length<=254?email:''
}
export function compare(a:Dataset,b:Dataset,domain:string,sample=false):Result{
  if([a,b].some(f=>f.column<0||f.column>=f.headers.length))throw new Error('Choose the email column in each file.')
  const crm=new Set(b.rows.map(r=>normalize(r,b.column)).filter(Boolean))
  if(!crm.size)throw new Error('No valid email addresses were found in the CRM column.')
  const seen=new Set<string>(),missing:string[]=[],matched:string[]=[]
  let duplicate=0,invalid=0
  for(const r of a.rows){
    const email=normalize(r,a.column)
    if(!email){invalid++;continue}
    if(seen.has(email)){duplicate++;continue}
    seen.add(email)
    if(crm.has(email))matched.push(email)
    else missing.push(email)
  }
  if(!seen.size)throw new Error('No valid email addresses were found in the website column.')
  return {report:{domain,total:a.rows.length,matched:matched.length,missing:missing.length,duplicate,invalid},missing,matched,sample}
}
export function sampleResult(){
  const visitors=['mila','casey','taylor','jules','noor','dylan','lee','remy','aarya','morgan','sam','robin']
  const file=(list:string[])=>'Email\n'+list.map(n=>n+'@example.com').join('\n')
  return compare(readCSV(file(visitors),'Enquiries.csv'),readCSV(file(visitors.filter((_,i)=>![1,5,8].includes(i))),'CRM.csv'),'example.com',true)
}
export function csvFor(addresses:string[]) {
  // Escape potentially executable spreadsheet cells as literal strings.
  return '\uFEFFEmail\r\n'+addresses.map(s=>'"'+(/^[=+\-@\t\r\n]/.test(s)?"'":'')+s.replaceAll('"','""')+'"').join('\r\n')
}
