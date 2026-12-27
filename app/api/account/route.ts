import {getChatGPTUser} from '@/app/chatgpt-auth'
import {getDb} from '@/db'
import {accounts} from '@/db/schema'
import {eq,and} from 'drizzle-orm'
import {z} from 'zod'
import {emptyAccount,currentAccount,PlanError,transition,visibleAccount,type Account} from '@/lib/plans'

export const dynamic='force-dynamic'
const count=z.number().int().min(0).max(50000)
const change=z.object({
  revision:z.number().int().nonnegative(),
  action:z.discriminatedUnion('type',[
    z.object({type:z.literal('switch'),plan:z.enum(['starter','professional','agency'])}).strict(),
    z.object({type:z.literal('cancel')}).strict(),
    z.object({type:z.literal('resume')}).strict(),
    z.object({type:z.literal('audit'),report:z.object({
      domain:z.string().max(253),total:count,matched:count,missing:count,invalid:count,duplicate:count,
    }).strict()}).strict(),
  ])
}).strict()

async function owner(){
  const u=await getChatGPTUser()
  if(u)return u.userId
  if(process.env.NODE_ENV==='development')return 'local-development'
  return null
}
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
const conflict=()=>reply({error:'This workspace changed in another tab. Please try again.'},409)
async function read(user:string,now:number){
  const db=getDb()
  const [row]=await db.select().from(accounts).where(eq(accounts.owner,user)).limit(1)
  const raw:Account=row?JSON.parse(row.state):emptyAccount()
  return {account:currentAccount(raw,now),revision:row?.revision??0}
}
export async function GET(){
  const user=await owner()
  if(!user)return reply({error:'Sign in to access this demo workspace.'},401)
  const now=Date.now()
  const {account,revision}=await read(user,now)
  return reply({account:visibleAccount(account,now),revision})
}
export async function POST(req:Request){
  const user=await owner()
  if(!user)return reply({error:'Sign in to manage your plan.'},401)
  if(req.headers.get('sec-fetch-site')==='cross-site' || !req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Invalid request.'},403)
  if(Number(req.headers.get('content-length'))>4096)return reply({error:'Request too large.'},413)
  const input=change.safeParse(await req.json().catch(()=>null))
  if(!input.success)return reply({error:'Check the plan or audit details.'},400)
  const now=Date.now()
  const {account,revision}=await read(user,now)
  if(revision!==input.data.revision)return conflict()
  const db=getDb()
  try{
    const updated=transition(account,input.data.action,now)
    const next={revision:revision+1,state:JSON.stringify(updated)}
    const changed=revision===0
      ?await db.insert(accounts).values({owner:user,...next}).onConflictDoNothing().returning({revision:accounts.revision})
      :await db.update(accounts).set(next).where(and(eq(accounts.owner,user),eq(accounts.revision,revision))).returning({revision:accounts.revision})
    if(!changed.length)return conflict()
    return reply({account:visibleAccount(updated,now),revision:next.revision})
  }catch(e){
    if(e instanceof PlanError)return reply({error:e.message},422)
    throw e
  }
}
