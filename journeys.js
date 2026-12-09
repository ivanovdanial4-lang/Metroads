(() => {
    function network(stops,routes){
        const neighbors=stops.map(()=>new Map());
        const modes=stops.map(()=>new Set());
        const lines=stops.map(()=>0);
        routes.forEach((route,index)=>{
            if(!route||route.deleted||!metroStops.kinds.includes(route.type))return;
            const ids=[...new Set((route.ids||[]).filter(id=>stops[id]))];
            for(const id of ids){
                modes[id].add(route.type);
                lines[id]++;
                for(const other of ids){
                    if(other===id)continue;
                    if(!neighbors[id].has(other))neighbors[id].set(other,new Set());
                    neighbors[id].get(other).add(index);
                }
            }
        });
        const plans=neighbors.map((near,from)=>{
            const reachable=new Map();
            for(const [to,routes] of near)reachable.set(to,{next:to,routes});
            const transfers=new Map();
            for(const [via,routes] of near){
                if(lines[via]<2)continue;
                for(const to of neighbors[via].keys()){
                    if(to===from||reachable.has(to))continue;
                    const cost=metroRail.dist(stops[from],stops[via])+metroRail.dist(stops[via],stops[to]);
                    if(cost<(transfers.get(to)?.cost??Infinity))transfers.set(to,{next:via,routes,cost});
                }
            }
            return new Map([...reachable,...transfers]);
        });
        return {neighbors,plans,modes,lines};
    }
    window.metroJourneys={network};
})();
