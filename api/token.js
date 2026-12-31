import * as Ably from 'ably'
export default async function handler(req,res){
 const {room,id}=req.query
 if(![room,id].every(x=>typeof x==='string' && /^[a-zA-Z0-9_-]{8,64}$/.test(x)))return res.status(400).end()
 if(!process.env.ABLY_API_KEY)return res.status(503).send('Set ABLY_API_KEY')
 const client=new Ably.Rest(process.env.ABLY_API_KEY)
 const token=await client.auth.createTokenRequest({clientId:id,capability:{['party:'+room]:['publish','subscribe']}})
 res.setHeader('Cache-Control','no-store')
 res.json(token)
}
