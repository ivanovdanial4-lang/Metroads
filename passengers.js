(() => {
    const caps=window.metroCatalog.map(m=>m.cap);
    const maxWait=145;
    const complaintThreshold=76;
    let queues=[],profiles=[],network;
    let boarded=0,completed=0,lastMinute=null,lastSavedWorld,profileDay;
    let clockMinutes=Number(s.passengerSave?.clock)||0,nextComplaint=0;
    const savedQueues=s.passengerSave?.queues;
    const complaints=new Set(s.passengerSave?.complaints||[]);
    const isCrowded=stop=>(s.liveQueues[stop]||0)>=complaintThreshold;
    delete s.passengerSave;

    function world(){
        try{return JSON.parse(storage.getItem('metroWorld'))||{}}catch{return {}}
    }

    function refresh(force=false){
        const saved=storage.getItem('metroWorld');
        const changed=saved!==lastSavedWorld;
        if(!force&&!changed&&profileDay===s.day)return;
        lastSavedWorld=saved;
        profileDay=s.day;
        const currentWorld=world();
        const {stops=[],routes=[]}=currentWorld;
        if(changed||!network)network=metroJourneys.network(stops,routes);
        const previous=profiles;
        profiles=stops.map((stop,id)=>stop?{
            ...metroRidership.profile(currentWorld,id,[...network.modes[id]],network.lines[id]),
            options:[],carry:previous[id]?.carry??savedQueues?.[id]?.carry??0,
            sequence:previous[id]?.sequence??savedQueues?.[id]?.sequence??0
        }:null);
        queues.length=stops.length;
        profiles.forEach((profile,id)=>{
            if(!profile){queues[id]=[];return}
            const plans=network.plans[id];
            const queue=queues[id]??savedQueues?.[id]?.waiting??[];
            queues[id]=queue.filter(person=>plans.has(person.dest)&&person.expires>clockMinutes).slice(0,profile.limit);
            let total=0;
            for(const [dest,plan] of plans){
                const transfer=plan.next!==dest;
                total+=metroRidership.weight(stops[id],stops[dest],profiles[dest])*(transfer?.6:1);
                profile.options.push({id:dest,weight:total});
            }
            profile.totalWeight=total;
        });
    }

    function publish(){
        s.liveQueues=queues.map(waiting=>waiting?.length||0);
        for(const id of complaints)if(!isCrowded(id))complaints.delete(id);
        s.liveBoarded=boarded;
        s.liveCompleted=completed;
    }

    function grow(profile,id,delta,minute){
        queues[id]=queues[id].filter(person=>person.expires>clockMinutes);
        if(!profile.totalWeight)return;
        profile.carry+=delta*profile.rate/60*metroRidership.period(minute)*fareDemandFactor(ticketPrice(s));
        const arrivals=Math.floor(profile.carry);
        profile.carry-=arrivals;
        const queue=queues[id],room=Math.max(0,profile.limit-queue.length);
        for(let i=0;i<Math.min(arrivals,room);i++){
            // Spread arrivals in proportion to destination weight without random bursts.
            const share=(++profile.sequence*.618033988749895)%1;
            const dest=profile.options.find(option=>option.weight>share*profile.totalWeight).id;
            queue.push({dest,at:clockMinutes,expires:clockMinutes+maxWait});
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

    function requeue(person,stop,transfer=false){
        const profile=profiles[stop],plan=network.plans[stop]?.get(person.dest);
        if(!profile||!plan||(transfer&&plan.next!==person.dest))return;
        const queue=queues[stop];
        if(queue.length>=profile.limit){
            const newcomer=queue.findLastIndex(rider=>!rider.paid);
            if(newcomer<0)return;
            queue.splice(newcomer,1);
        }
        queue.push({dest:person.dest,paid:true,connection:transfer||person.connection,transferred:person.transferred,at:clockMinutes,expires:clockMinutes+maxWait});
    }

    function unload(state,stop){
        const onboard=state.onboard||[];
        for(const person of onboard)if(person.dest!==stop)requeue(person,stop);
        state.onboard=[];
        publish();
    }

    function arrive(state,model,stop,upgrade,upcoming,route){
        let finished=0,transferTrips=0;
        state.onboard=(state.onboard||[]).filter(person=>{
            if(person.next!==stop)return true;
            if(person.dest===stop){
                finished++;
                if(person.transferred)transferTrips++;
            }else requeue(person,stop,true);
            return false;
        });
        completed+=finished;
        s.completedTrips=(s.completedTrips||0)+finished;
        s.completedTransfers=(s.completedTransfers||0)+transferTrips;
        if(!upcoming.length){publish();return}
        const capacity=Math.floor(caps[model]*(upgrade?1.2:1));
        let remaining=Math.max(0,capacity-state.onboard.length);
        let count=0,tickets=0,transferBoardings=0,wait=0,missed=0;
        const queue=queues[stop]||[],nextStops=new Set(upcoming);
        queues[stop]=queue.filter(person=>{
            if(person.expires<=clockMinutes)return false;
            const direct=network.neighbors[stop]?.get(person.dest);
            const plan=network.plans[stop]?.get(person.dest);
            const next=nextStops.has(person.dest)&&direct?.has(route)?person.dest:
                !person.paid&&plan?.routes.has(route)&&nextStops.has(plan.next)?plan.next:null;
            if(next===null)return true;
            if(!remaining){missed++;return true}
            remaining--;
            count++;
            if(person.connection)transferBoardings++;
            if(!person.paid)tickets++;
            wait+=Math.max(0,clockMinutes-person.at);
            state.onboard.push({dest:person.dest,next,paid:true,transferred:person.transferred||person.connection===true});
            return false;
        });
        boarded+=count;
        window.metroFinance?.stopVisit(route,{count,tickets,transfers:transferBoardings,wait,missed,load:state.onboard.length,capacity});
        publish();
    }

    function waiting(stop){
        const queue=queues[stop]||[], byDest=new Map();
        let transfers=0;
        for(const person of queue){
            byDest.set(person.dest,(byDest.get(person.dest)||0)+1);
            if(person.paid)transfers++;
        }
        const byDestination=[...byDest].map(([id,n])=>({id,n})).sort((a,b)=>b.n-a.n||a.id-b.id);
        return {total:queue.length,byDestination,transfers};
    }

    const snapshot=()=>({clock:clockMinutes,complaints:[...complaints],queues:profiles.map((profile,id)=>profile?{
        carry:profile.carry,sequence:profile.sequence,waiting:queues[id]
    }:null)});
    refresh();
    publish();
    window.metroPassengers={arrive,unload,waiting,clock,refresh,snapshot,caps,isCrowded};
    document.addEventListener('routesChanged',()=>{refresh();publish()});
    $('day').addEventListener('click',()=>{boarded=0;completed=0;publish()});
})();
