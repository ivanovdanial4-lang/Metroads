(()=>{if(!map)return;const markers=[];
function midpoint(path){
    let remaining=metroRail.length(path)/2;
    for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],length=metroRail.dist(a,b);
        if(!length)continue;
        if(remaining<=length)return [a[0]+(b[0]-a[0])*remaining/length,a[1]+(b[1]-a[1])*remaining/length];
        remaining-=length;
    }
    return path.at(-1);
}
function draw(){markers.splice(0).forEach(m=>m.remove());let w={};try{w=JSON.parse(storage.getItem('metroWorld')||'{}')}catch{}if(map.getZoom()<11)return;(w.routes||[]).forEach((r,i)=>{if(r.deleted)return;const path=(r.path||r.ids?.map(j=>w.stops[j])||[]).filter(p=>Array.isArray(p)&&p.length===2);if(path.length<2)return;const p=midpoint(path),el=document.createElement('button');el.className='mapRouteBadge';el.textContent=r.number||['B','T','E','M'][r.type]+(i+1);el.style.background=/^#[0-9a-f]{6}$/i.test(r.color||'')?r.color:'#475569';el.onclick=e=>{e.stopPropagation();if($('map').classList.contains('deletingObjects')){
    document.dispatchEvent(new CustomEvent('lineEdit',{detail:{event:'removeOnMap',index:i}}));
    return;
}if($('linePanel').hidden)$('lineOpen').click();document.dispatchEvent(new CustomEvent('lineEdit',{detail:{event:'focus',index:i}}))};const marker=new maplibregl.Marker({element:el,anchor:'bottom',offset:[0,-12]}).setLngLat(p).addTo(map);
el.setAttribute('aria-label',el.textContent);
markers.push(marker)})}document.addEventListener('routesChanged',draw);map.on('zoomend',draw);if(map.isStyleLoaded())draw();else map.once('load',draw)})();