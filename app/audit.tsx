import { useState, useRef } from 'react'
import {Download, FileSpreadsheet, UploadCloud, FileText, Printer, ShieldCheck, ScanSearch, Sparkles, Globe, X, ChevronDown, CheckCircle2} from 'lucide-react'
import {compare, csvFor, readCSV, sampleResult, type Dataset, type Result} from '@/lib/audit'
import {cleanDomain, format, offerOf, type Account, type Offer, type Summary} from '@/lib/plans'

type LoadProps={title:string; description:string; value:Dataset|null; onChange:(data:Dataset|null)=>void; disabled:boolean}
function Uploader({title,description,value,onChange,disabled}:LoadProps){
 const input=useRef<HTMLInputElement>(null)
 const [err,setErr]=useState('')
 const [over,setOver]=useState(false)
 const [reading,setReading]=useState(false)
 async function receive(file?:File){
  if(!file||disabled||reading)return
  setErr('');setReading(true);onChange(null)
  try{
   if(file.size>10*1024*1024)throw new Error('This file exceeds 10 MB.')
   if(!/\.(csv|tsv)$/i.test(file.name))throw new Error('Select a CSV or TSV file.')
   onChange(readCSV(await file.text(),file.name))
  }catch(e){setErr(e instanceof Error?e.message:'Cannot read this file.')}
  finally{setReading(false)}
 }
 return <section className="loader">
 <h3>{title}</h3><p className="small">{description}</p>
 <input type="file" accept=".csv,.tsv,text/csv" aria-label={title} ref={input} hidden onChange={e=>{void receive(e.target.files?.[0]);e.target.value=''}}/>
 {value?<div className="fileReady">
   <div className="fileRow"><FileSpreadsheet/><div><strong>{value.file}</strong><span className="small">{format(value.rows.length)} rows</span></div><button className="iconOnly" aria-label={'Remove '+title} onClick={()=>onChange(null)} disabled={disabled}><X size={18}/></button></div>
   <label>Email column<div className="select"><select disabled={disabled} value={value.column} onChange={e=>onChange({...value,column:Number(e.target.value)})}>
    <option value={-1} disabled>Select a column</option>
    {value.headers.map((h,i)=><option value={i} key={i}>{h||'Column '+(i+1)}</option>)}
   </select><ChevronDown size={16}/></div></label>
 </div>:<button className={'drop'+(over?' dragging':'')} onClick={()=>input.current?.click()} onDragOver={e=>{e.preventDefault();setOver(true)}} onDragLeave={()=>setOver(false)}
   onDrop={e=>{e.preventDefault();setOver(false);void receive(e.dataTransfer.files[0])}} disabled={disabled||reading}>
  <UploadCloud/><strong>{reading?'Reading file…':'Select a CSV file'}</strong><span>or drop it here · up to 10 MB</span>
 </button>}
 {err&&<p className="warning" role="alert">{err}</p>}
 </section>
}
function saveFile(r:Result){
 const url=URL.createObjectURL(new Blob([csvFor(r.missing)],{type:'text/csv;charset=utf-8;'}))
 const link=document.createElement('a');link.href=url;link.download=r.report.domain+'-unmatched.csv'
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function Stats({data:r}:{data:Summary}){
 return <div className="stats">
   <div><span>Website rows</span><strong>{format(r.total)}</strong></div>
   <div><span>Matched</span><strong>{format(r.matched)}</strong></div>
   <div><span>Unmatched</span><strong>{format(r.missing)}</strong></div>
 </div>
}
export function Report({current,sample,data,plans}:{current:Offer|null;sample:boolean;data:Summary;plans:()=>void}){
 const [brand,setBrand]=useState(''),[accent,setAccent]=useState('#285ce4')
 const agency=current?.id==='agency', pdf=current&&current.id!=='starter'
 const stamp='at'in data&&typeof data.at==='number'?data.at:Date.now()
 return <>
  <div className="printReport">
    <div className="reportBrand" style={{borderColor:accent,color:accent}}>{agency&&brand.trim()?brand.trim():'LeadRescue'}</div>
    <h2 id="modal-title">{sample?'Sample audit':'Enquiry audit'}</h2>
    <p className="domains"><strong>{data.domain}</strong> · {new Date(stamp).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</p>
    <Stats data={data}/>
    <p>{format(data.duplicate)} duplicate and {format(data.invalid)} invalid website rows were excluded from matching.</p>
    <p>Review unmatched addresses against CRM filters, alternate email addresses and recent submissions before following up.</p>
  </div>
  {agency&&<div className="brandControls"><label>Agency name<input type="text" maxLength={60} placeholder="Your agency" value={brand} onChange={e=>setBrand(e.target.value)}/></label><label>Colour<input type="color" value={accent} onChange={e=>setAccent(e.target.value)}/></label></div>}
  {pdf?<><button className="btn primary" onClick={()=>window.print()}><Printer size={18}/>Print or save PDF</button><p className="small center">Select Save as PDF in the print dialog.</p></>:<><p className="small">Professional and Agency include printable PDF reports.</p><button className="btn primary" onClick={plans}>View plans</button></>}
 </>
}

type AuditProps={
 account:Account;ready:boolean;busy:boolean;error:string;onClear:()=>void;plans:()=>void;manage:()=>void
 result:Result|null;setResult:(r:Result|null)=>void;save:(r:Summary)=>Promise<boolean>;report:(summary:Summary,sample:boolean)=>void
}
export function AuditPage({account:a,ready,busy,error,onClear,plans,manage,result,setResult,save,report}:AuditProps){
 const [enquiries,setWeb]=useState<Dataset|null>(null),[crm,setCRM]=useState<Dataset|null>(null)
 const [problem,setProblem]=useState(''),[website,setWebsite]=useState('')
 const [filter,setFilter]=useState<'missing'|'matched'>('missing'),[shown,show]=useState(30)
 const plan=offerOf(a.plan)
 const reset=()=>{onClear();setProblem('')}
 function display(r:Result|null){
   reset();show(30);setFilter('missing');setResult(r)
   if(r&&!r.sample){setCRM(null);setWeb(null)}
   window.scrollTo({top:0})
 }
 async function run(){
   reset()
   if(!plan){plans();return}
   const domain=cleanDomain(website)
   if(!domain){setProblem('Enter the website domain, such as example.com.');return}
   if(!enquiries||!crm){setProblem('Select a website file and a CRM file first.');return}
   try{
    const outcome=compare(enquiries,crm,domain)
    if(await save(outcome.report))display(outcome)
   }catch(e){setProblem(e instanceof Error?e.message:'Check both files.')}
 }
 if(result){
   const r=result.report, emails=result[filter]
   return <>
    <div className="pageTitle"><div><h1>{result.sample?'Sample audit':'Audit results'}</h1>
      <p className="domains">{r.domain} · {result.sample?'Example data, no usage counted':'Results saved as a summary in Activity'}</p></div><button className="btn secondary compact" onClick={()=>display(null)}>{result.sample?'Close sample':'New audit'}</button></div>
    <Stats data={r}/>
    <div className="panel"><div className="split"><h2>Enquiry matches</h2><div className="actions">
      <button className="btn secondary compact" onClick={()=>report(r,result.sample)}><FileText size={17}/>View report</button>
      <button className="btn primary compact" disabled={!r.missing} onClick={()=>saveFile(result)}><Download size={17}/>Unmatched CSV</button></div></div>
      <p>These addresses were checked against the CRM export. Review unmatched addresses before reaching out.</p>
      <p className="small">{r.duplicate} duplicate and {r.invalid} invalid website rows excluded. Export the list before starting a new audit or closing this tab.</p>
      <div className="switcher"><button aria-pressed={filter==='missing'} onClick={()=>{setFilter('missing');show(30)}}>Unmatched ({format(r.missing)})</button><button aria-pressed={filter==='matched'} onClick={()=>{setFilter('matched');show(30)}}>Matched ({format(r.matched)})</button></div>
      {emails.length?emails.slice(0,shown).map(email=><div className="emailRow" key={email}><span>{email}</span><span className={'status'+(filter==='missing'?' ending':'')}>{filter==='missing'?'Review':'Matched'}</span></div>):<div className="empty"><CheckCircle2/>No {filter==='missing'?'unmatched':'matched'} addresses</div>}
      {emails.length>shown&&<button className="link more" onClick={()=>show(shown+50)}>Show more</button>}
    </div>
   </>
 }
 return <>
  <div className="pageTitle"><div><h1>Enquiry audit</h1><p>Compare your website submissions with your CRM by email address.</p></div><button className="btn secondary compact" disabled={busy} onClick={()=>display(sampleResult())}><Sparkles size={17}/>Try sample audit</button></div>
  <div className="panel auditForm">
   {plan?<div className="split"><h2>{plan.name} plan</h2><button className="link" onClick={manage}>Manage plan</button></div>:<h2>Compare two exports</h2>}
   <p>{plan?format(plan.limit-a.used)+' enquiries left this month · '+a.domains.length+' of '+plan.sites+' websites used':'Choose a demo plan to run your own files, or try the sample audit for free.'}</p>
   <label className="siteLabel">Website domain<div className="inputWrap"><Globe size={18}/><input list="domains" type="text" value={website} onChange={e=>{setWebsite(e.target.value);reset()}} placeholder="example.com" autoComplete="off" maxLength={253} disabled={busy}/></div></label>
   <datalist id="domains">{a.domains.map(d=><option value={d} key={d}/>)}</datalist>
   <div className="fileGrid">
    <Uploader title="Website enquiries" description="Elementor or another form export" value={enquiries} disabled={busy} onChange={d=>{setWeb(d);reset()}}/>
    <Uploader title="CRM records" description="HubSpot or another contact export" value={crm} disabled={busy} onChange={d=>{setCRM(d);reset()}}/>
   </div>
   <div className="hint"><ShieldCheck size={18}/>CSV files stay in your browser. Only the website domain, date and summary counts are saved.</div>
   {(error||problem)&&<p className="warning" role="alert">{problem||error}</p>}
   <div className="split"><p className="small">{enquiries?'This audit will use '+format(enquiries.rows.length)+' website rows.':'Each website row counts toward your monthly limit.'}</p>
   <button className="btn primary compact" disabled={busy||!ready} onClick={run}><ScanSearch size={18}/>{busy?'Checking…':plan?'Run audit':'Choose a plan'}</button></div>
  </div>
 </>
}
