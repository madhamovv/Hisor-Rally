"""Kesh Cup private two-player rooms. Run with python server.py."""
import os, re, secrets, time, asyncio
from pathlib import Path
from urllib.parse import urlsplit
from aiohttp import web, WSMsgType

rooms = {}
alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

async def home(req):
    return web.FileResponse(Path(__file__).with_name('index.html'))

async def socket(req):
    if urlsplit(req.headers.get('Origin','')).netloc != req.host:
        raise web.HTTPForbidden()
    ws = web.WebSocketResponse(heartbeat=20, max_msg_size=32768)
    await ws.prepare(req)
    code = req.query.get('room','')
    host = code == 'new'
    if host:
        if len(rooms)>=300:
            await ws.send_str('busy')
            return ws
        while True:
            code = ''.join(secrets.choice(alphabet) for _ in range(7))
            if code not in rooms: break
        group = rooms[code] = [ws]
    else:
        group = rooms.get(code)
        if not group or len(group)!=1:
            await ws.send_str('full' if group else 'missing')
            return ws
        group.append(ws)
    try:
        await ws.send_str('code:'+code)
        if not host:
            await group[0].send_str('paired')
            await ws.send_str('paired')
        start=time.monotonic()
        count=0
        while True:
            msg=await ws.receive(timeout=600 if len(group)==1 else 40)
            if msg.type!=WSMsgType.TEXT: break
            now=time.monotonic()
            if now-start>=1: start,count=now,0
            count+=1
            if count>150 or (not host and len(msg.data)>512): break
            if len(group)!=2 or not msg.data.startswith('{'): continue
            other=group[1 if host else 0]
            await asyncio.wait_for(other.send_str(msg.data),3)
    except (asyncio.TimeoutError,ConnectionError):
        pass
    finally:
        if rooms.get(code) is group:
            del rooms[code]
            await asyncio.gather(*(x.close() for x in group),return_exceptions=True)
    return ws

app=web.Application()
app.router.add_get('/',home)
app.router.add_get('/index.html',home)
app.router.add_get('/room',socket)
web.run_app(app,port=int(os.getenv('PORT','8080')))
