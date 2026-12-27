export const offers = [
  { id: 'starter', name: 'Starter', price: 9, sites: 1, limit: 1000, history: 7, description: 'For a single business website', reports: 'CSV exports' },
  { id: 'professional', name: 'Professional', price: 29, sites: 5, limit: 10000, history: 90, description: 'For growing sales teams', reports: 'CSV exports and PDF reports' },
  { id: 'agency', name: 'Agency', price: 99, sites: 25, limit: 50000, history: 365, description: 'For agencies managing clients', reports: 'CSV exports and branded PDFs' },
] as const
export type Offer = typeof offers[number]
export type Plan = Offer['id']
export const offerOf = (id: Plan | null) => offers.find(o => o.id === id) ?? null
export const format = (n:number) => n.toLocaleString('en-US')
export function features(o:Offer) {
  return [
    o.sites + (o.sites===1?' website':' websites'),
    format(o.limit)+' enquiries per month',
    o.reports,
    (o.history === 365?'1 year':o.history+' days')+' of audit history',
  ]
}

export type Summary = {domain:string; total:number; matched:number; missing:number; invalid:number; duplicate:number}
export type Audit = Summary & {at:number; id:string}
export type Entry = {at:number; message:string}
export type Account = {
  plan:Plan|null
  since:number
  next:number
  cancel:boolean
  domains:string[]
  used:number
  audits:Audit[]
  events:Entry[]
}
export type Snapshot = {account:Account; revision:number}
export type Action = {type:'switch'; plan:Plan} | {type:'cancel'|'resume'} | {type:'audit'; report:Summary}
export const emptyAccount = ():Account => ({plan:null, since:0, next:0, cancel:false, domains:[], used:0, audits:[], events:[]})
export const day = 86400000
// Keep the original UTC day when renewing after February or another short month.
export function nextAnniversary(start:number, now:number) {
  const anchor=new Date(start), current=new Date(now)
  const year=current.getUTCFullYear(), month=current.getUTCMonth()
  function boundary(m:number){
    const last = new Date(Date.UTC(year,m+1,0)).getUTCDate()
    return Date.UTC(year,m,Math.min(anchor.getUTCDate(),last),anchor.getUTCHours(),anchor.getUTCMinutes(),anchor.getUTCSeconds(),anchor.getUTCMilliseconds())
  }
  return boundary(month)>now ? boundary(month) : boundary(month+1)
}
function note(a:Account, at:number, message:string) {
  a.events = [{at,message},...a.events].slice(0,30)
}
export function currentAccount(raw:Account, now:number):Account {
  const a:Account={...raw, audits:raw.audits.filter(r=>now-r.at<365*day)}
  if (a.plan && a.next<=now) {
    const plan = offerOf(a.plan)!
    a.domains=[]; a.used=0
    if(a.cancel) {
      note(a, a.next, plan.name + ' demo ended')
      a.plan=null; a.cancel=false; a.next=0; a.since=0
    } else {
      note(a, a.next, plan.name + ' demo renewed')
      a.next=nextAnniversary(a.since,now)
    }
  }
  return a
}
export function visibleAccount(a:Account, now:number) {
  const days=offerOf(a.plan)?.history ?? 0
  return {...a,audits:days?a.audits.filter(r=>now-r.at<days*day):[]}
}
export function cleanDomain(value:string) {
  const trimmed=value.trim()
  if(!trimmed || /[\s@?#]/.test(trimmed)) return ''
  try{
    const url=new URL(/^https?:\/\//i.test(trimmed)?trimmed:'https://'+trimmed)
    if (url.username || url.password || url.port) return ''
    const host=url.hostname.toLowerCase().replace(/^www\./,'').replace(/\.$/,'')
    if(host.length>253 || !host.includes('.') || !/^[a-z]{2,63}$/.test(host.split('.').at(-1)!)) return ''
    return host.split('.').every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(s))?host:''
  }catch{return ''}
}
export function changeBlock(a:Account, o:Offer) {
  if (a.domains.length>o.sites || a.used>o.limit)
    return 'This month’s usage exceeds the '+o.name+' limits. You can switch when your allowance resets.'
  return ''
}
export class PlanError extends Error {}
export function transition(raw:Account, action:Action, now:number):Account {
  const a=currentAccount(raw,now)
  const active=offerOf(a.plan)
  if(action.type==='switch'){
    const chosen=offerOf(action.plan)
    if(!chosen || chosen===active)throw new PlanError('Choose a different plan.')
    const block=changeBlock(a,chosen)
    if(block)throw new PlanError(block)
    if(!active){a.since=now; a.next=nextAnniversary(now,now)}
    a.plan=chosen.id; a.cancel=false
    note(a,now,active?'Switched from '+active.name+' to '+chosen.name:'Started '+chosen.name+' demo')
    return a
  }
  if(!active)throw new PlanError('Select a demo plan first.')
  if(action.type==='cancel' || action.type==='resume'){
    if(a.cancel===(action.type==='cancel'))throw new PlanError('That change is already in effect.')
    a.cancel=action.type==='cancel'
    note(a,now,active.name+(a.cancel?' cancellation scheduled':' renewal restored'))
  } else if(action.type==='audit') {
    const r=action.report
    const domain=cleanDomain(r.domain)
    if(!domain)throw new PlanError('Enter a valid website domain.')
    const counts=[r.total,r.matched,r.missing,r.duplicate,r.invalid]
    if (counts.some(c=>!Number.isSafeInteger(c)||c<0) || r.missing+r.matched===0 || r.matched+r.missing+r.duplicate+r.invalid!==r.total)
      throw new PlanError('Check the imported enquiry data and try again.')
    if(r.total+a.used>active.limit)throw new PlanError('This file would exceed your monthly enquiry limit. Use a smaller file or switch plans.')
    if(!a.domains.includes(domain)){
      if(a.domains.length>=active.sites)throw new PlanError('You’ve reached your website limit for this month. Switch plans to audit another website.')
      a.domains=[...a.domains,domain]
    }
    a.used+=r.total
    a.audits=[{...r,domain,id:crypto.randomUUID(),at:now},...a.audits].slice(0,500)
  }
  return a
}
