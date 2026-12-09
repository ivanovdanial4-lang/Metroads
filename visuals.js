(() => {
    if (!map) return;
    const fc=features=>({type:'FeatureCollection',features});
    const feature=(p,l,w,color,height,base=0,angle=0)=>({
        type:'Feature',properties:{color,height,base},
        geometry:{type:'Polygon',coordinates:[metroGeo.polygon(p,l,w,angle)]}
    });
    const depotDesigns=[
        {width:39,depth:30,height:7,color:'#a99072',trim:'#f5ad49',bays:4},
        {width:44,depth:48,height:9,color:'#a86d65',trim:'#e86a61',bays:3,tracks:true},
        {width:38,depth:42,height:8,color:'#848298',trim:'#a98aff',bays:3,wires:true},
        {width:59,depth:64,height:12,color:'#708393',trim:'#49b9dc',bays:3,tracks:true}
    ];
    function depotModel(p,kind,index){
        const {width,depth,height,color,trim,bays,tracks,wires}=depotDesigns[kind]||depotDesigns[0];
        const lngScale=111320*Math.max(.05,Math.cos(p[1]*Math.PI/180));
        const parts=[];
        function box(x,y,w,d,h,tint,base=0){
            const part=feature([p[0]+x/lngScale,p[1]+y/111320],d,w,tint,h,base);
            part.properties.depotIndex=index;
            parts.push(part);
        }
        box(0,-11,width+13,depth+30,.15,'#566069');
        box(0,0,width,depth,height,color);
        box(0,0,width+.8,depth+.8,height+.45,'#4e5964',height);
        box(0,-depth/2-.15,width+.3,.8,height-1,trim,height-1.6);
        for(let i=0;i<bays;i++){
            const x=(i-(bays-1)/2)*width/(bays+.4);
            box(x,-depth/2-.15,width/(bays+1.6),.65,height*.62,'#263643');
            box(x,-depth/2-.45,width/(bays+1.6),.2,height*.58,'#6a8598',height*.45);
            if(tracks){
                for(const rail of [-.78,.78])box(x+rail,-depth/2-9,.15,18,.26,'#362f29',.15);
                for(let j=2;j<=16;j+=3)box(x,-depth/2-j,2.1,.37,.22,'#61513f',.15);
            }else{
                box(x-width/(bays*2),-depth/2-8,.19,11,.19,'#e4d7b3',.15);
            }
            if(wires){
                box(x+3.1,-depth/2-16,.3,.3,5,'#abb8c4',.15);
                box(x,-depth/2-8,.1,17,5.08,'#b3c2cf',5);
            }
        }
        if(kind===3){
            box(width*.32,depth*.23,11,14,height+5,'#6e91a4',height);
            box(width*.32,depth*.23,11.4,14.4,height+5.4,trim,height+5);
            for(const x of [-width*.22,0])box(x,depth*.20,7,10,height+1.3,'#334e5c',height);
        }else if(kind===1){
            box(0,0,width*.65,depth*.91,height+1.1,'#697780',height+.45);
            box(0,0,width*.27,depth*.85,height+1.7,'#93a0a6',height+1.1);
        }else{
            for(const x of [-width*.22,width*.22])box(x,depth*.16,6,8,height+1.2,'#85929c',height+.45);
        }
        return parts;
    }
    let volumesKey, wasNight;
    function update() {
        const enabled=map.getPitch()>15&&map.getZoom()>=16;
        const visibility=enabled?'visible':'none';
        $('map').classList.toggle('depotModelsVisible',enabled);
        if (map.getLayoutProperty('metroVolumes','visibility')!==visibility) {
            map.setLayoutProperty('metroVolumes','visibility',visibility);
        }
        if (!enabled) return;
        const saved=storage.getItem('metroWorld')||'{}';
        const depots=s.depotPositions||[];
        const key=saved+'|'+JSON.stringify([depots,s.depotKinds]);
        if (key===volumesKey) return;
        volumesKey=key;
        let world;
        try {world=JSON.parse(saved)||{}} catch {world={}}
        const stops=world.stops||[];
        const headings=new Map();
        for (const route of world.routes||[]) {
            if (route.deleted) continue;
            const ids=route.ids||[];
            ids.forEach((id,index)=>{
                if (headings.has(id)) return;
                const prev=stops[ids[index-1]]||stops[id];
                const next=stops[ids[index+1]]||stops[id];
                if (!prev||!next) return;
                const e=(next[0]-prev[0])*Math.cos(prev[1]*Math.PI/180);
                headings.set(id,Math.atan2(e,next[1]-prev[1]));
            });
        }
        const features=[];
        stops.forEach((point,id)=>{
            if(!point)return;
            const [lng,lat]=point;
            const heading=headings.get(id)||0;
            const lngScale=111320*Math.max(.05,Math.cos(lat*Math.PI/180));
            const p=[lng+Math.cos(heading)*7/lngScale,lat-Math.sin(heading)*7/111320];
            const angle=heading*180/Math.PI;
            features.push(feature(p,9,2.5,'#768b9b',2.6,0,angle),feature(p,10,3,'#c7d6df',2.9,2.6,angle));
        });
        for(const [index,p] of depots.entries())features.push(...depotModel(p,s.depotKinds?.[index],index));
        map.getSource('metroVolumes').setData(fc(features));
    }
    function lighting() {
        const hour=Number(storage.getItem('metroClock')||'360')/60;
        const night=hour<6||hour>=20;
        if (night===wasNight) return;
        wasNight=night;
        document.getElementById('map').classList.toggle('metroNight',night);
        if (map.getLayer('osm')) {
            map.setPaintProperty('osm','raster-brightness-max',night?.62:1);
            map.setPaintProperty('osm','raster-saturation',night?-.35:0);
        }
        map.setLight({anchor:'viewport',color:night?'#aabde9':'#fff4dc',intensity:night?.35:.65,position:[1.5,210,45]});
    }
    function init() {
        map.addSource('metroVolumes',{type:'geojson',data:fc([])});
        map.addLayer({id:'metroVolumes',type:'fill-extrusion',source:'metroVolumes',paint:{
            'fill-extrusion-color':['get','color'],'fill-extrusion-height':['get','height'],
            'fill-extrusion-base':['get','base'],'fill-extrusion-opacity':1
        }});
        update();
        lighting();
        map.on('pitchend',update);
        map.on('zoomend',update);
        for(const event of ['depotBuilt','depotRemoved'])document.addEventListener(event,update);
        setInterval(()=>{update();lighting()},1000);
    }
    if (map.isStyleLoaded()) init();
    else map.once('load',init);
})();
