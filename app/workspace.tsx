'use client'
import { useCallback, useState, useEffect, useRef } from 'react'
import { CircleHelp, FlaskConical, Check, ChevronDown, CircleCheck, ShieldCheck, History, Sparkles, TriangleAlert } from 'lucide-react'
import { offers, offerOf, features, format, emptyAccount, type Snapshot, type Account, type Action } from '@/lib/plans'
import {AuditPage} from './audit'
import {PlanDialog, type Modal, type Page, date} from './dialog'
import type {Result} from '@/lib/audit'
const labels:Record<Page,string>={plans:'Plans & billing',audit:'Enquiry audit',activity:'Activity'}
function Limits({account:a,manage}:{account:Account;manage:()=>void}){
 const tier=offerOf(a.plan)
 if(!tier)return null
 return <div className="usage">
  <div><b>{tier.name} <span className={'status'+(a.cancel?' ending':'')}>{a.cancel?'Ending':'Active'}</span></b>
  <span className="small">{a.cancel?'Ends ':'Resets '}{date(a.next)}</span></div>
  <div className="meter"><div>{a.domains.length} / {tier.sites} {tier.sites===1?'website':'websites'}</div><progress max={tier.sites} value={a.domains.length} aria-label="Website usage"/></div>
  <div className="meter"><div>{format(a.used)} / {format(tier.limit)} enquiries</div><progress max={tier.limit} value={a.used} aria-label="Enquiry usage"/></div>
  <button className="btn secondary compact" onClick={manage}>Manage plan</button>
 </div>
}
function FAQ(){
 const qa=[
  ['How does an enquiry audit work?','Choose a website and select two CSV files, one with website submissions and one with CRM records. LeadRescue matches email addresses and lists the ones that only appear in your website export. Review them before taking action.'],
  ['How are the monthly limits counted?','Each nonempty website row counts once per audit, including duplicates and rows with invalid addresses. CRM rows and sample audits are free. A website is a distinct domain. The www prefix is ignored and subdomains count separately. Both limits reset on your monthly renewal date.'],
  ['Can I change or cancel my plan?','Yes. Switch plans immediately and keep your existing usage and reset date. Downgrades are available when the current usage fits the new plan. Cancel in Manage plan to stop renewal at the end of your current month. You can undo a cancellation before that date.'],
  ['What happens to my data?','CSV files and contact details stay in the open browser tab. Only your plan, website domain, audit times and summary counts are saved to this workspace. History shows up to 500 summaries within your plan’s time window. Export unmatched email addresses before leaving the page.'],
  ['Will I be charged?','No. All three monthly prices are shown in US dollars for this demo. The plan limits work, but the app never asks for card details or collects payment.'],
 ]
 return <section className="faq" aria-labelledby="faq-title"><h2 id="faq-title">Frequently asked questions</h2>
 {qa.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={19}/></summary><p>{a}</p></details>)}</section>
}
function Activity({account:a,go,open}:{account:Account;go:(page:Page)=>void;open:(modal:Modal)=>void}){
 const tier=offerOf(a.plan)
 return <>
 <div className="pageTitle"><div><h1>Activity</h1><p>Audit summaries and changes to your demo subscription.</p></div><button className="btn primary compact" onClick={()=>go('audit')}>New audit</button></div>
 <Limits account={a} manage={()=>open({kind:'manage'})}/>
 <section className="panel"><h2>Audit history</h2>
 {tier&&<p className="small">Up to 500 summaries from the past {tier.history} days. Email lists stay in the audit tab.</p>}
 {!a.audits.length?<div className="empty"><History/><b>No saved audits yet</b><span>{tier?'Compare two CSV exports to save a summary.':'Choose a plan to save audit summaries.'}</span><button className="link" onClick={()=>go(tier?'audit':'plans')}>{tier?'Open enquiry audit':'View plans'}</button></div>:
  <div className="tableWrap"><table><thead><tr><th>Website</th><th>Date</th><th>Rows</th><th>Matched</th><th>Unmatched</th><th><span className="sr">Details</span></th></tr></thead>
   <tbody>{a.audits.map(r=><tr key={r.id}><td>{r.domain}</td><td>{date(r.at,true)}</td><td>{format(r.total)}</td><td>{format(r.matched)}</td><td>{format(r.missing)}</td><td><button className="link" onClick={()=>open({kind:'report',summary:r,sample:false})}>View</button></td></tr>)}</tbody></table></div>}
 </section>
 <section className="panel"><h2>Plan activity</h2>
 {a.events.length?a.events.map((e,i)=><div className="event" key={e.at+'-'+i}><CircleCheck size={17}/><b>{e.message}</b><span>{date(e.at,true)}</span></div>):<p>Plan changes will appear here after you choose a demo plan.</p>}</section>
 </>
}
export default function Workspace(){
 const [snapshot,setSnapshot]=useState<Snapshot>({account:emptyAccount(),revision:0})
 const [ready,setReady]=useState(false)
 const a=snapshot.account, current=offerOf(a.plan)
 const [busy,setBusy]=useState(false)
 const [page,setPage]=useState<Page>('plans')
 const [modal,setModal]=useState<Modal|null>(null)
 const [error,setError]=useState('')
 const [connectError,setConnectError]=useState('')
 const [result,setResult]=useState<Result|null>(null)
 const responseSeq=useRef(0)
 const refresh=useCallback(async()=>{
   const seq=++responseSeq.current
   try{
     const res=await fetch('/api/account',{cache:'no-store'})
     if(!res.ok)throw new Error()
     const fresh:Snapshot=await res.json()
     if(seq===responseSeq.current){setSnapshot(fresh);setReady(true);setConnectError('')}
   } catch {
     if(seq===responseSeq.current){setConnectError('Couldn’t load your subscription. Reconnect to manage your plan.');setReady(false)}
   }
 },[])
 useEffect(()=>{
   refresh()
   function sync(){const hash=window.location.hash.slice(1);setPage(hash==='audit'||hash==='activity'?hash:'plans');setModal(null);setError('');window.scrollTo({top:0})}
   sync()
   window.addEventListener('hashchange',sync)
   return ()=>window.removeEventListener('hashchange',sync)
 },[refresh])
 useEffect(()=>{
   if(!a.next)return
   const timer=setTimeout(()=>refresh(),Math.min(2147483000,Math.max(10000,a.next-Date.now()+250)))
   return ()=>clearTimeout(timer)
 },[a.next,refresh,snapshot])
 useEffect(()=>{
   const sync=()=>{if(!busy&&!document.hidden)void refresh()}
   document.addEventListener('visibilitychange',sync)
   return ()=>document.removeEventListener('visibilitychange',sync)
 },[refresh,busy])
 function open(m:Modal|null){setError('');setModal(m)}
 function go(to:Page){
   setPage(to);open(null)
   if(window.location.hash!=='#'+to)window.location.hash=to
   window.scrollTo({top:0})
 }
 async function mutate(action:Action):Promise<boolean>{
   if(!ready||busy)return false
   responseSeq.current++;setBusy(true);setError('')
   try{
     const res=await fetch('/api/account',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({revision:snapshot.revision,action})})
     const value=await res.json() as Snapshot & {error?:string}
     if(!res.ok){
       if(res.status===409)await refresh()
       setError(value.error||'Could not save. Try again.')
       return false
     }
     setSnapshot(value);return true
   }catch{
     setError('Couldn’t confirm this change. Check Activity before trying again.');await refresh();return false
   }finally{setBusy(false)}
 }
 return <>
 <header className="top"><div className="headerInner">
  <a href="#plans" className="logo" onClick={()=>go('plans')}><img src="/favicon.svg" alt="" width={35} height={35}/>LeadRescue</a>
  <nav aria-label="Workspace">
   {(['audit','activity','plans'] as Page[]).map(key=><a key={key} aria-current={page===key?'page':undefined} href={'#'+key} onClick={()=>go(key)}>{labels[key]}</a>)}
  </nav>
  <div className="tools">
   <button className="demo" onClick={()=>open({kind:'demo'})}><FlaskConical size={16}/>Demo mode</button>
   <button className="iconOnly" onClick={()=>open({kind:'help'})} aria-label="Help"><CircleHelp size={21}/></button>
  </div>
 </div></header>
 <main className={page==='plans'?'pricing':'work'}>
  {connectError&&<div role="alert" className="warning"><TriangleAlert size={18}/>{connectError}<button className="link" onClick={refresh}>Retry</button></div>}
  {page==='plans'&&<>
   <div className="hero"><h1>{current?'Plans & billing':'Choose your plan'}</h1>
   <p>{current?'Manage your monthly limits or switch to a different plan.':'Find website enquiries missing from your CRM, on one site or across many.'}</p></div>
   <Limits account={a} manage={()=>open({kind:'manage'})}/>
   <div className="quickPlans" aria-label="Jump to a plan">{offers.map(o=><button key={o.id} onClick={()=>{const node=document.getElementById(o.id);node?.scrollIntoView({block:"start"});node?.focus({preventScroll:true})}}>{o.name}<strong>{"$"+o.price}</strong></button>)}</div>
   <div className="cards">
   {offers.map(o=>{
     const active=o===current, featured=o.id==='professional'
     const verb=current?o.price>current.price?'Upgrade to':'Switch to':'Choose'
     return <article key={o.id} id={o.id} tabIndex={-1} className={'card '+o.id+(featured&&!current||active?' highlight':'')}>
      <div className="art"><img src={'/'+o.id+'.svg'} alt="" width={640} height={232}/>
       {active?<span className="flag"><CircleCheck size={14}/>Current plan</span>:featured&&!current?<span className="flag"><Sparkles size={14}/>Recommended</span>:null}
      </div>
      <div className="cardBody">
       <h2>{o.name}</h2><p className="muted">{o.description}</p>
       <div className="price"><strong>{'$'+o.price}</strong><span>/ month</span></div>
       <button disabled={busy||!ready} className={'btn '+(active||featured&&!current?'primary':'secondary')} onClick={()=>open(active?{kind:'manage'}:{kind:'select',tier:o})}>{active?'Manage plan':verb+' '+o.name}</button>
       <ul className="features">{features(o).map(line=><li key={line}><span className="check"><Check size={13} strokeWidth={3}/></span>{line}</li>)}</ul>
      </div>
     </article>
   })}
   </div>
   <div className="footnote"><ShieldCheck size={17}/><span>All prices in USD. No charges in demo mode.</span></div>
   <FAQ/>
  </>}
  <div hidden={page!=='audit'}>
    <AuditPage account={a} ready={ready} busy={busy} error={!modal?error:''} onClear={()=>setError('')} plans={()=>go('plans')} result={result} setResult={setResult}
      save={report=>mutate({type:'audit',report})} manage={()=>open({kind:'manage'})} report={(summary,sample)=>open({kind:'report',summary,sample})}/>
  </div>
  {page==='activity'&&<Activity account={a} go={go} open={open}/>}
 </main>
 {modal&&<PlanDialog key={modal.kind} modal={modal} account={a} ready={ready} busy={busy} error={error} open={open} go={go} submit={async action=>{
   if(await mutate(action))open(action.type==='switch'?{kind:'success'}:{kind:'manage'})
 }}/>}
 </>
}
