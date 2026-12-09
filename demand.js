(() => {
    function read(key,fallback){
        try{return JSON.parse(storage.getItem(key))||fallback}catch{return fallback}
    }

    function tripForecast(world,stops,origin,profiles,fare){
        const weights=stops.filter(id=>id!==origin).map(id=>({
            id,weight:metroRidership.weight(world.stops[origin],world.stops[id],profiles.get(id))
        }));
        const totalWeight=weights.reduce((sum,dest)=>sum+dest.weight,0);
        const total=Math.round(profiles.get(origin).rate*metroRidership.dailyHours*fareDemandFactor(fare));
        let cumulative=0,allocated=0;
        return weights.map(({id,weight})=>{
            cumulative+=weight;
            const next=Math.round(total*cumulative/totalWeight);
            const demand=next-allocated;
            allocated=next;
            return {id,demand};
        });
    }

    function shortestTrips(graph,origin){
        const first={node:origin,line:-1,cost:0,key:origin+':-1'};
        const distances=new Map([[first.key,0]]), previous=new Map(),best=new Map();
        const pending=[first];
        while(pending.length){
            pending.sort((a,b)=>b.cost-a.cost);
            const cur=pending.pop();
            if(cur.cost!==distances.get(cur.key))continue;
            if(!best.has(cur.node))best.set(cur.node,cur.key);
            for(const edge of graph[cur.node]){
                const cost=cur.cost+edge.weight+(cur.line>=0&&cur.line!==edge.line?240:0);
                const key=edge.to+':'+edge.line;
                if(cost>=(distances.get(key)??Infinity))continue;
                distances.set(key,cost);
                previous.set(key,{key:cur.key,line:edge.line});
                pending.push({node:edge.to,line:edge.line,cost,key});
            }
        }
        return {best,previous};
    }

    function simulate(world,fleet,fare){
        const points=world.stops||[],routes=world.routes||[];
        const stops=points.flatMap((p,i)=>p?[i]:[]);
        const graph=Array.from({length:points.length},()=>[]);
        const capacity=routes.map((r,i)=>!r||r.deleted?0:fleet
            .filter(v=>v.route===i&&window.metroCatalog[v.model]?.kind===r.type&&(v.condition??100)>=20&&!v.serviceJob?.finish)
            .reduce((n,v)=>n+Math.round(window.metroCatalog[v.model].cap*6*(v.upgrade?1.2:1)),0));
        routes.forEach((route,i)=>{
            if(!capacity[i])return;
            for(let j=1;j<route.ids.length;j++){
                const a=route.ids[j-1],b=route.ids[j];
                if(!points[a]||!points[b])continue;
                const weight=60+metroRail.dist(points[a],points[b])/[9,8,8,13][route.type];
                graph[a].push({to:b,line:i,weight});
                graph[b].push({to:a,line:i,weight});
            }
        });
        const modes=metroStops.usedModes(routes);
        const profiles=new Map(stops.map(id=>[id,metroRidership.profile(world,id,metroStops.modes(world.stopTypes?.[id],modes.get(id)))]));
        let served=0,unserved=0,transfers=0;
        const loads=routes.map(()=>0),queues=Array(points.length).fill(0);
        for(const origin of stops){
            const {best,previous}=shortestTrips(graph,origin);
            for(const {id,demand} of tripForecast(world,stops,origin,profiles,fare)){
                if(!demand)continue;
                let key=best.get(id);
                let count=0;
                if(key){
                    const used=new Set();
                    while(previous.has(key)){
                        const prev=previous.get(key);
                        used.add(prev.line);
                        key=prev.key;
                    }
                    const lines=[...used];
                    count=Math.max(0,Math.min(demand,...lines.map(i=>capacity[i]-loads[i])));
                    for(const i of lines)loads[i]+=count;
                    transfers+=count*Math.max(0,lines.length-1);
                }
                served+=count;
                unserved+=demand-count;
                queues[origin]+=demand-count;
            }
        }
        return {served,unserved,transfers,loads,queues,reputation:Math.round(100*served/Math.max(1,served+unserved))};
    }

    window.metroDemand=()=>simulate(read('metroWorld',{}),read('metroFleet',[]),ticketPrice(s));
    window.metroSimulate=simulate;
})();
