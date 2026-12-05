(() => {
    const caps=window.metroCatalog.map(m=>m.cap);
    let queues=[], destinations=[], boarded=0, completed=0, lastMinute=null;
    let lastSavedWorld, clockMinutes=0, nextComplaint=0;
    const complaints=new Map();
    function refresh() {
        const saved=storage.getItem('metroWorld');
        if (saved===lastSavedWorld) return;
        lastSavedWorld=saved;
        let world;
        try {world=JSON.parse(saved)||{}} catch {world={}}
        const count=world.stops?.length||0;
        destinations=Array.from({length:count},()=>new Set());
        for (const r of world.routes||[]) {
            if (r.deleted) continue;
            const stops=[...new Set((r.ids||[]).filter(id=>destinations[id]))];
            for (const start of stops) for (const end of stops) {
                if (start!==end) destinations[start].add(end);
            }
        }
        queues.length=count;
        destinations.forEach((ids,i)=>{
            queues[i]??=new Map();
            for(const id of queues[i].keys()) if(!ids.has(id)) queues[i].delete(id);
            if(!ids.size)complaints.delete(i);
        });
    }
    function count(stop) {
        return [...(queues[stop]?.values()||[])].reduce((sum,n)=>sum+Math.floor(n),0);
    }
    function publish() {
        s.liveQueues=queues.map((_,i)=>count(i));
        s.liveBoarded=boarded;
        s.liveCompleted=completed;
    }
    function report(stop,kind,value) {
        if (kind!=='relief') {
            const previous=complaints.get(stop);
            if(previous===kind||previous==='full'||(!previous&&clockMinutes<nextComplaint))return;
            complaints.set(stop,kind);
            nextComplaint=clockMinutes+60;
        } else {
            if (!complaints.delete(stop)) return;
        }
        window.metroEvents?.passenger(stop,kind,value);
    }
    function clock() {
        const minute=metroService.clock();
        if (lastMinute===null) {lastMinute=minute;return}
        const delta=(minute-lastMinute+1440)%1440;
        lastMinute=minute;
        if (!delta) return;
        clockMinutes+=delta;
        refresh();
        const factor=minute>=420&&minute<600||minute>=960&&minute<1140?2.5:minute<300?.15:1;
        destinations.forEach((ids,stop)=>{
            if (!ids.size) return;
            const queue=queues[stop];
            const growth=Math.min(delta*factor*.15,Math.max(0,5000-count(stop)))/ids.size;
            for (const id of ids) queue.set(id,(queue.get(id)||0)+growth);
        });
        publish();
        let worst=-1;
        for (let i=0;i<queues.length;i++) {
            if (!complaints.has(i)&&s.liveQueues[i]>=18&&(worst<0||s.liveQueues[i]>s.liveQueues[worst])) worst=i;
        }
        if (worst>=0) report(worst,'wait',s.liveQueues[worst]);
    }
    function arrive(state,model,stop,upgrade,upcoming) {
        state.onboard??=[];
        const before=state.onboard.length;
        state.onboard=state.onboard.filter(id=>id!==stop);
        completed+=before-state.onboard.length;
        let room=Math.floor(caps[model]*(upgrade?1.2:1))-state.onboard.length;
        const queue=queues[stop];
        if(queue){
            let left=0;
            for(const dest of upcoming){
                const waiting=Math.floor(queue.get(dest)||0);
                if(!waiting)continue;
                const take=Math.min(waiting,Math.max(0,room));
                for(let i=0;i<take;i++)state.onboard.push(dest);
                queue.set(dest,queue.get(dest)-take);
                boarded+=take;
                room-=take;
                left+=waiting-take;
            }
            if(left>=3)report(stop,'full',left);
            else if(count(stop)<=5)report(stop,'relief',count(stop));
        }
        publish();
    }
    function waiting(stop) {
        const byDestination=[...(queues[stop]?.entries()||[])].map(([id,value])=>({id,n:Math.floor(value)}))
            .filter(x=>x.n>0).sort((a,b)=>b.n-a.n||a.id-b.id);
        return {total:count(stop),byDestination};
    }
    refresh();
    publish();
    window.metroPassengers={arrive,waiting,clock,refresh,caps};
    setInterval(clock,1000);
    document.addEventListener('routesChanged',()=>{refresh();publish()});
    $('day').addEventListener('click',()=>{boarded=0;completed=0;publish()});
})();
