(() => {
    const caps=window.metroCatalog.map(m=>m.cap);
    let queues=[], profiles=[], boarded=0, completed=0, lastMinute=null;
    let lastSavedWorld, profileDay, clockMinutes=0, nextComplaint=0;
    const complaintThreshold=76;
    const complaints=new Set();
    const isCrowded=stop=>(s.liveQueues[stop]||0)>=complaintThreshold;

    function refresh(){
        const saved=storage.getItem('metroWorld');
        if(saved===lastSavedWorld&&profileDay===s.day)return;
        lastSavedWorld=saved;
        profileDay=s.day;
        let world;
        try{world=JSON.parse(saved)||{}}catch{world={}}
        const stops=world.stops||[], network=stops.map(()=>({destinations:new Set(),types:new Set(),routes:0}));
        for(const route of world.routes||[]){
            if(!route||route.deleted||!metroStops.kinds.includes(route.type))continue;
            const ids=[...new Set((route.ids||[]).filter(id=>stops[id]))];
            for(const id of ids){
                const entry=network[id];
                entry.routes++;
                entry.types.add(route.type);
                for(const dest of ids)if(id!==dest)entry.destinations.add(dest);
            }
        }
        const previous=profiles;
        profiles=stops.map((stop,id)=>{
            const entry=network[id];
            if(!stop||!entry.destinations.size)return null;
            return {...metroRidership.profile(world,id,[...entry.types],entry.routes),
                options:[],carry:previous[id]?.carry||0,sequence:previous[id]?.sequence||0};
        });
        queues.length=stops.length;
        profiles.forEach((profile,id)=>{
            const queue=queues[id]??=new Map();
            const valid=network[id].destinations;
            for(const dest of queue.keys())if(!valid.has(dest))queue.delete(dest);
            if(!profile){complaints.delete(id);return}
            const waiting=count(id);
            if(waiting>profile.limit){
                let cumulative=0,retained=0;
                for(const [dest,list] of queue){
                    cumulative+=list.length;
                    const next=Math.round(profile.limit*cumulative/waiting);
                    list.length=next-retained;
                    retained=next;
                    if(!list.length)queue.delete(dest);
                }
            }
            let total=0;
            for(const dest of valid){
                total+=metroRidership.weight(stops[id],stops[dest],profiles[dest]);
                profile.options.push({id:dest,weight:total});
            }
            profile.totalWeight=total;
        });
    }

    function count(stop){
        let n=0;
        for(const waiting of queues[stop]?.values()||[])n+=waiting.length;
        return n;
    }

    function publish(){
        s.liveQueues=queues.map((_,i)=>count(i));
        for(const id of complaints)if(!isCrowded(id))complaints.delete(id);
        s.liveBoarded=boarded;
        s.liveCompleted=completed;
    }

    function grow(profile,id,delta,minute){
        const queue=queues[id];
        for(const [dest,waiting] of queue){
            let expired=0;
            while(expired<waiting.length&&waiting[expired]<=clockMinutes)expired++;
            if(expired===waiting.length)queue.delete(dest);
            else if(expired)waiting.splice(0,expired);
        }
        profile.carry+=delta*profile.rate/60*metroRidership.period(minute)*fareDemandFactor(ticketPrice(s));
        const arrivals=Math.floor(profile.carry);
        profile.carry-=arrivals;
        const room=Math.max(0,profile.limit-count(id));
        for(let i=0;i<Math.min(arrivals,room);i++){
            // Spread arrivals in proportion to destination weight without random bursts.
            const share=(++profile.sequence*.618033988749895)%1;
            const dest=profile.options.find(option=>option.weight>share*profile.totalWeight).id;
            if(!queue.has(dest))queue.set(dest,[]);
            queue.get(dest).push(clockMinutes+145);
        }
    }

    function clock(){
        const minute=metroService.clock();
        if(lastMinute===null){lastMinute=minute;return}
        const delta=(minute-lastMinute+1440)%1440;
        lastMinute=minute;
        if(!delta)return;
        clockMinutes+=delta;
        refresh();
        profiles.forEach((profile,id)=>{if(profile)grow(profile,id,delta,minute)});
        publish();
        if(clockMinutes<nextComplaint)return;
        let worst=-1;
        for(let id=0;id<queues.length;id++){
            if(!complaints.has(id)&&isCrowded(id)&&(worst<0||s.liveQueues[id]>s.liveQueues[worst]))worst=id;
        }
        if(worst>=0){
            complaints.add(worst);
            nextComplaint=clockMinutes+60;
            window.metroEvents?.passenger(worst);
        }
    }

    function arrive(state,model,stop,upgrade,upcoming,route){
        state.onboard??=[];
        const before=state.onboard.length;
        state.onboard=state.onboard.filter(id=>id!==stop);
        completed+=before-state.onboard.length;
        let room=Math.floor(caps[model]*(upgrade?1.2:1))-state.onboard.length;
        let boardedHere=0;
        const queue=queues[stop];
        if(queue){
            for(const dest of upcoming){
                const waiting=queue.get(dest);
                const take=Math.min(waiting?.length||0,Math.max(0,room));
                if(!take)continue;
                for(let i=0;i<take;i++)state.onboard.push(dest);
                waiting.splice(0,take);
                if(!waiting.length)queue.delete(dest);
                boardedHere+=take;
                room-=take;
            }
        }
        boarded+=boardedHere;
        if(boardedHere)window.metroFinance?.board(route,boardedHere);
        publish();
    }

    function waiting(stop){
        const byDestination=[...(queues[stop]?.entries()||[])].map(([id,list])=>({id,n:list.length}))
            .sort((a,b)=>b.n-a.n||a.id-b.id);
        return {total:count(stop),byDestination};
    }
    refresh();
    publish();
    window.metroPassengers={arrive,waiting,clock,refresh,caps,isCrowded};
    document.addEventListener('routesChanged',()=>{refresh();publish()});
    $('day').addEventListener('click',()=>{boarded=0;completed=0;publish()});
})();
