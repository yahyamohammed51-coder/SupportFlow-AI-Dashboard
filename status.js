export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET') return res.status(405).json({ok:false,error:'Method not allowed'});
  const url=process.env.SHEET_WEB_APP_URL, token=process.env.DASHBOARD_TOKEN;
  if(!url||!token||!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(url)) return res.status(503).json({ok:false,error:'Dashboard connection not configured'});
  try{
    const upstream=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'dashboard',token}),redirect:'follow',signal:AbortSignal.timeout(20000)});
    const d=await upstream.json();
    if(!upstream.ok||!d.ok||d.version!=='3'||!d.state) throw Error('Bridge rejected');
    return res.status(200).json(d);
  }catch(e){return res.status(502).json({ok:false,error:'Unable to read live ledger. Check deployment and dashboard token.'});}
}
