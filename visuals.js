(() => {
    if (!map) return;
    const fc=features=>({type:'FeatureCollection',features});
    const feature=(p,l,w,color,height,base=0,angle=0)=>({
        type:'Feature',properties:{color,height,base},
        geometry:{type:'Polygon',coordinates:[metroGeo.polygon(p,l,w,angle)]}
    });
    let volumesKey, wasNight;
    function update() {
        const enabled=map.getPitch()>15&&map.getZoom()>=16;
        const visibility=enabled?'visible':'none';
        if (map.getLayoutProperty('metroVolumes','visibility')!==visibility) {
            map.setLayoutProperty('metroVolumes','visibility',visibility);
        }
        if (!enabled) return;
        const saved=storage.getItem('metroWorld')||'{}';
        const depots=s.depotPositions||[];
        const key=saved+'|'+JSON.stringify(depots);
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
        for (const p of depots) features.push(feature(p,45,24,'#657789',8));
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
        setInterval(()=>{update();lighting()},1000);
    }
    if (map.isStyleLoaded()) init();
    else map.once('load',init);
})();
