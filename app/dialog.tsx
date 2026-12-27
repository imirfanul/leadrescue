import {useEffect, useRef, type ReactNode} from 'react'
import { FlaskConical, X, CircleCheck, Globe, FileCheck2, CalendarDays, LoaderCircle, ScanSearch, LifeBuoy } from 'lucide-react'
import { offerOf, format, changeBlock, type Offer, type Summary, type Account, type Action } from '@/lib/plans'
import {Report} from './audit'
export type Page='plans'|'audit'|'activity'
export type Modal = {kind:'select';tier:Offer}|{kind:'help'|'demo'|'cancel'|'resume'|'manage'|'success'}|{kind:'report';summary:Summary;sample:boolean}
export const date=(ts:number, time=false)=>new Intl.DateTimeFormat('en-US',{day:'numeric',month:'short',year:'numeric',...(time?{hour:'numeric',minute:'2-digit'}:{})}).format(ts)
function Hint({children}:{children:ReactNode}) {
 return <div className="hint"><FlaskConical size={17}/><span>{children}</span></div>
}
type Props={modal:Modal;account:Account;ready:boolean;busy:boolean;error:string;open:(m:Modal|null)=>void;go:(page:Page)=>void;submit:(action:Action)=>void}
export function PlanDialog({modal,account:a,ready,busy,error,open,go,submit}:Props){
 const el=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=el.current!; d.showModal();return ()=>d.close()},[])
 const current=offerOf(a.plan), selected=modal.kind==='select'?modal.tier:null
 const blocked=selected?changeBlock(a,selected):''
 const close=()=>open(null)
 return <dialog ref={el} aria-labelledby="modal-title" onCancel={e=>{e.preventDefault();if(!busy)close()}} onClick={e=>{if(e.target===e.currentTarget&&!busy)close()}}>
 <div className="dialogBody">
  <button className="iconOnly close" aria-label="Close dialog" disabled={busy} onClick={close}><X size={20}/></button>
  {selected&&<>
   <div className="miniArt"><img alt="" src={'/'+selected.id+'.svg'}/></div>
   <h2 id="modal-title">{current?'Switch to ':'Choose '}{selected.name}</h2>
   <p>{selected.sites} {selected.sites===1?'website':'websites'} and {format(selected.limit)} enquiries per month.</p>
   <div className="line"><span>Monthly price</span><b>{'$'+selected.price} USD</b></div>
   <div className="line"><span>Due today in demo mode</span><b>$0.00</b></div>
   <Hint>{current?'Your plan changes immediately. Usage carries over until '+date(a.next)+'.'+(a.cancel?' Switching restores renewal.':''):'This demo renews monthly. Switch or cancel anytime. No payment details are needed.'}</Hint>
   {(blocked||error)&&<p className="warning" role="alert">{blocked||error}</p>}
   <button className="btn primary" disabled={busy||!ready||!!blocked} onClick={()=>submit({type:'switch',plan:selected.id})}>{busy?<LoaderCircle className="spin"/>:current?'Confirm switch':'Activate demo plan'}</button>
   <button className="plain" disabled={busy} onClick={close}>Back to plans</button>
  </>}
  {modal.kind==='success'&&current&&<>
   <div className="bigIcon"><CircleCheck/></div><h2 id="modal-title">{current.name} is active</h2>
   <p>Your demo includes {format(current.limit)} monthly enquiries across {current.sites} {current.sites===1?'website':'websites'}. Your allowance resets on {date(a.next)}.</p>
   <button className="btn primary" onClick={()=>go('audit')}>Open enquiry audit</button>
   <button className="plain" onClick={close}>View plans</button>
  </>}
  {modal.kind==='manage'&&current&&<>
   <div className="bigIcon"><CalendarDays/></div><h2 id="modal-title">Manage {current.name}</h2>
   <p>{'$'+current.price} USD per month · Demo subscription</p>
   <div className="line"><span>{a.cancel?'Access ends':'Renews'}</span><b>{date(a.next,true)}</b></div>
   <div className="line"><span>Enquiries used</span><b>{format(a.used)} / {format(current.limit)}</b></div>
   <div className="line"><span>Websites used</span><b>{a.domains.length} / {current.sites}</b></div>
   {a.domains.length>0&&<p className="small domains">{a.domains.join(', ')}</p>}
   <Hint>{a.cancel?'Your cancellation is scheduled. Restore renewal before your plan ends.':'Your demo renews automatically at no charge.'}</Hint>
   <button className="btn primary" onClick={()=>go('plans')}>Compare plans</button>
   <button className={'plain '+(a.cancel?'':'danger')} onClick={()=>open({kind:a.cancel?'resume':'cancel'})}>{a.cancel?'Undo cancellation':'Cancel subscription'}</button>
  </>}
  {(modal.kind==='cancel'||modal.kind==='resume')&&current&&<>
   <div className="bigIcon"><CalendarDays/></div>
   <h2 id="modal-title">{a.cancel?'Restore monthly renewal?':'Cancel '+current.name+'?'}</h2>
   <p>{a.cancel?'Keep this demo active past '+date(a.next)+'. The allowance resets each month at no charge.':'You can use your plan until '+date(a.next,true)+'. After that, new file audits and saved history will be unavailable until you choose another plan.'}</p>
   {error&&<p className="warning" role="alert">{error}</p>}
   <button className={'btn '+(a.cancel?'primary':'red')} disabled={busy||!ready} onClick={()=>submit({type:a.cancel?'resume':'cancel'})}>{a.cancel?'Restore renewal':'Confirm cancellation'}</button>
   <button className="plain" onClick={close} disabled={busy}>Go back</button>
  </>}
  {modal.kind==='demo'&&<>
   <div className="bigIcon"><FlaskConical/></div><h2 id="modal-title">Demo mode</h2>
   <p>Try any of the three plans. Switch plans, review your monthly usage, or cancel renewal. Your choices are saved in this private workspace.</p>
   <p>Prices are illustrative. No money changes hands. This version uses CSV exports and does not connect to your website or CRM directly.</p>
   <button className="btn primary" onClick={()=>go('plans')}>View plans</button>
  </>}
  {modal.kind==='help'&&<>
   <div className="bigIcon"><LifeBuoy/></div><h2 id="modal-title">Using LeadRescue</h2>
   <div className="point"><Globe/><div><b>Export your enquiries</b><p>Get website and CRM CSV files with email columns for the same period.</p></div></div>
   <div className="point"><ScanSearch/><div><b>Check for gaps</b><p>Compare the two lists by email. Check spelling and export filters before treating an address as a missed lead.</p></div></div>
   <div className="point"><FileCheck2/><div><b>Review and export</b><p>Save your unmatched addresses as a CSV before closing the tab. Only summary counts and your domain are stored.</p></div></div>
   <button className="btn primary" onClick={()=>go('audit')}>Open enquiry audit</button>
  </>}
  {modal.kind==='report'&&<Report current={current} sample={modal.sample} data={modal.summary} plans={()=>go('plans')}/>}
  {!current&&['cancel','resume','manage','success'].includes(modal.kind)&&<><h2 id="modal-title">This plan has ended</h2><button className="btn primary" onClick={()=>go('plans')}>View plans</button></>}
 </div></dialog>
}
