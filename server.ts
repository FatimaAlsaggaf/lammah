import 'dotenv/config';
import express from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';
import {health,chat,summarizeFeedback,discoverNeeds} from './server/apiHandlers';
import {platformApi} from './server/platformApi';
import {eventPost} from './server/eventPost';
import {providerHealth} from './server/providerHealth';
const root=path.dirname(fileURLToPath(import.meta.url));
async function startServer(){
 const app=express();const port=Number(process.env.PORT)||3000;
 app.use(express.json({limit:'1500kb'}));
 const routes:Record<string,(r:Request)=>Promise<Response>>={'/api/health':health,'/api/platform':platformApi,'/api/agent/chat':chat,'/api/agent/summarize-feedback':summarizeFeedback,'/api/agent/discover-needs':discoverNeeds,'/api/agent/event-post':eventPost,'/api/agent/status':providerHealth};
 for(const [url,handler] of Object.entries(routes))app.all(url,async(req,res)=>{try{const method=req.method;const response=await handler(new Request('http://localhost'+url,{method,...(!['GET','HEAD'].includes(method)?{body:JSON.stringify(req.body??{}),headers:{'Content-Type':'application/json'}}:{})}));response.headers.forEach((v,k)=>res.setHeader(k,v));res.status(response.status).send(await response.text());}catch{res.status(500).json({error:'تعذر إكمال الطلب.'})}});
 if(process.env.NODE_ENV!=='production'){const vite=await createViteServer({server:{middlewareMode:true},appType:'spa'});app.use(vite.middlewares)}else{const dist=path.join(root,'dist');app.use(express.static(dist));app.get('*',(_req,res)=>res.sendFile(path.join(dist,'index.html')))}
 app.listen(port,'0.0.0.0',()=>console.log('Lammah listening on port '+port));
}
startServer();
