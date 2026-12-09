(() => {
    const radii=[.38,.55,.42,.76];
    const platforms=[58,96,60,165];
    function profile(w,i,modes,routeCount=1){
        const point=w.stops[i];
        const district=window.metroCity?.district(w,point);
        const population=district?.population??12000;
        const jobs=district?.jobs??5000;
        const density=(population+jobs*.7)/25;
        const radius=Math.max(.35,...modes.map(kind=>radii[kind]||0));
        const nearby=w.stops.reduce((n,stop,id)=>
            n+(stop&&id!==i&&metroRail.dist(stop,point)<radius*900?1:0),0);
        const rate=Math.min(115,Math.max(3,Math.PI*radius*radius*density*.56/(16*(1+nearby*.45))));
        const limit=Math.max(42,...modes.map(kind=>platforms[kind]||0))+Math.min(36,Math.max(0,routeCount-1)*12);
        return {rate,limit,attraction:Math.max(1,population+jobs)};
    }
    function weight(a,b,profile){
        const km=metroRail.dist(a,b)/1000;
        return Math.sqrt(profile.attraction)/(1+Math.pow(km/1.5,1.35));
    }
    function period(minute){
        if(minute>=420&&minute<600||minute>=960&&minute<1140)return 1.65;
        if(minute<360||minute>=1320)return .25;
        return 1;
    }
    const dailyHours=Array.from({length:24},(_,hour)=>period(hour*60)).reduce((a,b)=>a+b,0);
    window.metroRidership={profile,weight,period,dailyHours};
})();
