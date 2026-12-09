(() => {
    if(!map)return;
    const {t,duration}=metroService;
    const popup=new maplibregl.Popup({className:'servicePopup',maxWidth:'290px',closeOnClick:false,offset:12});
    const telemetry={
        ru:['Пробег','Скорость'],en:['Mileage','Speed'],uk:['Пробіг','Швидкість'],
        cs:['Najeto','Rychlost'],pl:['Przebieg','Prędkość'],es:['Kilometraje','Velocidad'],
        de:['Laufleistung','Geschwindigkeit'],zh:['里程','速度']
    };
    const unit=(name,value,digits=0)=>new Intl.NumberFormat(lang,{style:'unit',unit:name,maximumFractionDigits:digits}).format(value);
    let selected, lastRender='';
    const world=()=>{try{return JSON.parse(storage.getItem('metroWorld')||'{}')}catch{return {}}};
    const stopName=id=>t(3)+' '+(id+1);
    const lineNumber=(route,index)=>route.number||['B','T','E','M'][route.type]+(index+1);
    const routeName=(route,index)=>lineNumber(route,index)+(route.name?' · '+route.name:'');
    function element(tag,text,className){
        const el=document.createElement(tag);
        if(text!=null)el.textContent=text;
        if(className)el.className=className;
        return el;
    }
    function lineButton(route,index){
        const button=element('button',routeName(route,index),'serviceLine');
        if(/^#[0-9a-f]{6}$/i.test(route.color||''))button.style.setProperty('--line-color',route.color);
        button.type='button';
        button.onclick=()=>{
            popup.remove();
            if($('linePanel').hidden)$('lineOpen').click();
            document.dispatchEvent(new CustomEvent('lineEdit',{detail:{event:'focus',index}}));
        };
        return button;
    }
    function row(name,value){
        const line=element('div',null,'serviceRow');
        line.append(typeof name==='string'?element('span',name):name,element('strong',value));
        return line;
    }
    function render(){
        if(!selected)return;
        const w=world(),content=element('div',null,'serviceDetails');
        let point,key;
        if(selected.type==='stop'){
            const id=selected.id;
            point=w.stops?.[id];
            if(!point){popup.remove();return}
            const waiting=window.metroPassengers.waiting(id);
            const arrivals=new Map((window.metroFleetLive?.arrivals(id)||[]).map(arrival=>[arrival.route,arrival]));
            const routes=(w.routes||[]).flatMap((route,index)=>!route.deleted&&route.ids?.includes(id)?[[route,index]]:[]);
            const modes=metroStops.modes(w.stopTypes?.[id],new Set(routes.map(([route])=>route.type)));
            content.append(element('h3',stopName(id)));
            if(modes.length){
                const badges=element('div',null,'stopModes');
                for(const mode of modes){
                    const badge=element('span',metroStops.name(mode),'stopModeBadge');
                    badge.style.setProperty('--mode-color',metroStops.colors[mode]);
                    badges.append(badge);
                }
                content.append(badges);
            }
            content.append(row(t(4),waiting.total));
            if(waiting.transfers)content.append(row(lang==='ru'?'На пересадке':lang==='uk'?'На пересадці':'Transferring',waiting.transfers));
            if(waiting.byDestination.length){
                content.append(element('small',t(5)));
                for(const {id,n} of waiting.byDestination.slice(0,4))content.append(row(stopName(id),n));
                const others=waiting.byDestination.slice(4).reduce((sum,dest)=>sum+dest.n,0);
                if(others)content.append(row('…',others));
            }
            if(routes.length){
                const heading=element('small',t(6));
                heading.title=t(12);
                content.append(heading);
                for(const [route,index] of routes){
                    const eta=arrivals.get(index);
                    content.append(row(lineButton(route,index),contentEta(eta)));
                }
                if(!arrivals.size)content.append(element('small',t(8)));
            }
            key=JSON.stringify([lang,modes,waiting,routes.map(([r,i])=>[routeName(r,i),r.color,contentEta(arrivals.get(i))])]);
        } else if(selected.type==='vehicle'){
            const vehicle=window.metroFleetLive?.vehicle(selected.id);
            if(!vehicle){popup.remove();return}
            const route=w.routes?.[vehicle.route];
            point=vehicle.point;
            const name=window.metroCatalog[vehicle.model].name+' №'+vehicle.number;
            content.append(element('h3',name));
            if(route&&!route.deleted)content.append(lineButton(route,vehicle.route));
            const [mileage,speed]=telemetry[lang]||telemetry.en;
            const distance=unit('kilometer',vehicle.mileage/1000,1);
            const velocity=unit('kilometer-per-hour',vehicle.speed);
            content.append(row(mileage,distance),row(speed,velocity),row(t(10),vehicle.onboard+' / '+vehicle.capacity));
            if(selected.stop!=null&&w.stops?.[selected.stop]){
                const stopButton=element('button',stopName(selected.stop),'serviceLine');
                stopButton.type='button';
                stopButton.onclick=()=>stop(selected.stop);
                content.append(stopButton);
            }
            key=JSON.stringify([lang,name,route?.name,route?.color,vehicle.onboard,vehicle.capacity,distance,velocity,selected.stop]);
        } else {
            point=selected.point;
            const routes=selected.routes.map(i=>[w.routes?.[i],i]).filter(([r])=>r&&!r.deleted);
            if(routes.length<2){popup.remove();return}
            content.append(element('h3',t(9)),...routes.map(([r,i])=>lineButton(r,i)));
            key=JSON.stringify([lang,routes.map(([r,i])=>[routeName(r,i),r.color])]);
        }
        if(key!==lastRender){
            popup.setDOMContent(content);
            popup.getElement()?.querySelector('.maplibregl-popup-close-button')?.setAttribute('aria-label',lang==='ru'?'Закрыть':'Close');
            lastRender=key;
        }
        popup.setLngLat(point);
    }
    function contentEta(arrival){
        if(!arrival)return '—';
        if(arrival.seconds>0)return duration(arrival.seconds);
        return arrival.departure>1?t(14)+' '+duration(arrival.departure):t(7);
    }
    function open(item){
        selected=item;
        lastRender='';
        render();
        if(selected&&!popup.isOpen())popup.addTo(map);
    }
    popup.on('close',()=>{selected=null;lastRender=''});
    function stop(id){if(world().stops?.[id])open({type:'stop',id})}
    function close(){
        if(!popup.isOpen())return false;
        popup.remove();
        return true;
    }
    window.metroServiceMap={stop,close};
    document.addEventListener('metroMapInspect',e=>{
        if(!map.getLayer('stop-points')||!$('mainMenu').hidden)return;
        const {point,lngLat}=e.detail;
        const box=[[point.x-7,point.y-7],[point.x+7,point.y+7]];
        const stopId=metroStops.hit(map,point);
        const number=window.metroFleetLive?.nearest(point,stopId!==null?9:15);
        if(number!=null){open({type:'vehicle',id:number,stop:stopId});return}
        if(stopId!==null){stop(stopId);return}
        const shared=map.queryRenderedFeatures(box,{layers:['route-shared']})
            .find(f=>f.properties.routeIds?.includes(','));
        if(shared){
            open({type:'shared',point:lngLat,routes:shared.properties.routeIds.split(',').map(Number)});
            return;
        }
        popup.remove();
    });
    document.addEventListener('routesChanged',render);
    document.addEventListener('stopsChanged',render);
    document.addEventListener('lineServiceChanged',render);
    $('lang').addEventListener('change',render);
    setInterval(render,750);
})();
