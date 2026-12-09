(() => {
    const slots=['auto','1','2','3'];
    const keys=['metroWorld','metroFleet','metroFleetSerial','metroEconomy','metroClock','metroMode','metroEra',
        'metroTutorial','metroTutorialV2','metroTutorialV3','metroCityName','metroEvents','metroSession'];
    const storageKey=slot=>'metroSaveV1:'+slot;
    const pendingKey='metroSavePending';
    const runtimeKey='metroRuntimeResume';
    const labels={
        ru:['Сохранения','Автосохранение','Слот','Пусто','Сохранить','Загрузить','Экспорт JSON','Импорт JSON','День','Заменить сохранение в этом слоте?','Загрузить это сохранение? Состояние текущей игры изменится.','Игра сохранена','Файл сохранения недействителен','Не удалось записать сохранение. Попробуйте экспорт в файл.','Нет активной игры'],
        en:['Saved games','Autosave','Slot','Empty','Save','Load','Export JSON','Import JSON','Day','Overwrite this slot?','Load this save? Your current session will change.','Game saved','Invalid save file','Could not save to this browser. You can export a file instead.','No active game'],
        uk:['Збереження','Автозбереження','Слот','Порожньо','Зберегти','Завантажити','Експорт JSON','Імпорт JSON','День','Перезаписати цей слот?','Завантажити це збереження? Поточна гра зміниться.','Гру збережено','Некоректний файл збереження','Не вдалося записати в браузері. Спробуйте експорт у файл.','Немає активної гри']
    };
    const labelsFor=()=>labels[lang]||labels.en;
    let restoring=false;
    const parse=value=>JSON.parse(value||'null');
    const jsonObject=value=>Boolean(value&&typeof value==='object'&&!Array.isArray(value));
    const point=value=>Array.isArray(value)&&value.length===2&&Number.isFinite(value[0])&&Number.isFinite(value[1])&&
        Math.abs(value[0])<=180&&Math.abs(value[1])<=90;

    function normalize(save){
        if(save?.version!==1||typeof save.created!=='number'||!Number.isFinite(save.created)||!jsonObject(save.state))throw Error('save');
        const state=Object.fromEntries(keys.map(key=>[key,save.state[key]??'']));
        if(Object.values(state).some(value=>typeof value!=='string'))throw Error('fields');
        const world=parse(state.metroWorld),fleet=parse(state.metroFleet),economy=parse(state.metroEconomy);
        if(!jsonObject(world)||!point(world.origin)||!Array.isArray(world.stops)||!world.stops.every(p=>p===null||point(p))||
            !Array.isArray(world.routes)||!world.routes.every(route=>jsonObject(route)&&(route.deleted||
                (Number.isInteger(route.type)&&route.type>=0&&route.type<=3&&Array.isArray(route.ids)&&
                route.ids.every(id=>Number.isInteger(id)&&world.stops[id])&&(!route.path||Array.isArray(route.path)&&route.path.every(point))))))throw Error('world');
        if(!Array.isArray(fleet)||!fleet.every(v=>jsonObject(v)&&Number.isInteger(v.model)&&v.model>=0&&v.model<window.metroCatalog.length)||
            !jsonObject(economy)||!Number.isFinite(economy.cash)||!Number.isSafeInteger(economy.day)||economy.day<1||
            economy.depotPositions&&!economy.depotPositions.every?.(point))throw Error('economy');
        const city=typeof save.city==='string'?save.city.slice(0,120):'';
        return {version:1,created:save.created,city,day:economy.day,state};
    }

    function slotData(slot){
        try{return normalize(parse(localStorage.getItem(storageKey(slot))))}catch{return null}
    }

    function restorePending(){
        let pending,previous;
        try{
            pending=localStorage.getItem(pendingKey);
            if(!pending)return;
            const save=slots.includes(pending)?slotData(pending):normalize(parse(pending));
            if(!save)return;
            previous=Object.fromEntries([...keys,'metroStart',runtimeKey].map(key=>[key,localStorage.getItem(key)]));
            localStorage.removeItem(pendingKey);
            // Make room for a different map before writing the replacement snapshot.
            for(const key of keys)localStorage.removeItem(key);
            for(const [key,value] of Object.entries(save.state))if(value)localStorage.setItem(key,value);
            localStorage.removeItem(runtimeKey);
            localStorage.setItem('metroStart','1');
        }catch(error){
            if(previous){
                for(const key of keys)localStorage.removeItem(key);
                for(const [key,value] of Object.entries(previous))if(value!==null)localStorage.setItem(key,value);
            }
            console.warn('MetroAds save could not be restored',error);
        }finally{if(pending)localStorage.removeItem(pendingKey)}
    }

    function capture(){
        const fields=Object.fromEntries(keys.map(key=>[key,storage.getItem(key)||'']));
        let world;
        try{world=parse(fields.metroWorld)}catch{return null}
        if(!world?.origin)return null;
        const economy={...s,passengerSave:window.metroPassengers?.snapshot(),fleetRuntime:window.metroFleetLive?.runtimeSnapshot()};
        for(const key of ['liveQueues','liveBoarded','liveCompleted'])delete economy[key];
        fields.metroFleet=JSON.stringify(window.metroFleetData?.snapshot()??parse(fields.metroFleet)??[]);
        fields.metroEconomy=JSON.stringify(economy);
        return normalize({version:1,created:Date.now(),city:fields.metroCityName, state:fields});
    }

    function saveSlot(slot){
        const snapshot=capture();
        if(!snapshot)return false;
        localStorage.setItem(storageKey(slot),JSON.stringify(snapshot));
        return true;
    }
    function autosave(){
        if(restoring||storage.getItem('metroStart')==='1')return;
        try{saveSlot('auto')}catch(error){console.warn('MetroAds autosave could not be written',error)}
    }
    function load(value){
        localStorage.setItem(pendingKey,value);
        restoring=true;
        location.reload();
    }
    function exportSave(snapshot){
        const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}));
        const link=document.createElement('a');
        link.href=url;
        link.download='metroads-day-'+snapshot.day+'.json';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),2000);
    }

    function panel(){
        const l=labelsFor(),root=$('menuSaveList'),status=$('menuSaveStatus');
        $('menuSavesOpen').textContent=l[0];
        $('menuSaveTitle').textContent=l[0];
        $('menuImport').textContent=l[7];
        $('menuExportCurrent').textContent=l[6];
        let active=false;
        try{active=Boolean(parse(storage.getItem('metroWorld'))?.origin)}catch{}
        $('menuExportCurrent').disabled=!active;
        root.replaceChildren(...slots.map(slot=>{
            const snapshot=slotData(slot),row=document.createElement('article');
            const title=document.createElement('strong');
            title.textContent=slot==='auto'?l[1]:l[2]+' '+slot;
            const meta=document.createElement('small');
            meta.textContent=snapshot?[snapshot.city,l[8]+' '+snapshot.day,new Date(snapshot.created).toLocaleString(lang)].filter(Boolean).join(' · '):l[3];
            const actions=document.createElement('div');
            if(slot!=='auto')actions.append(button(l[4],()=>{
                if(snapshot&&!confirm(l[9]))return;
                try{
                    if(!saveSlot(slot)){status.textContent=l[14];return}
                    panel();
                    status.textContent=l[11];
                }catch{status.textContent=l[13]}
            },!active));
            actions.append(button(l[5],()=>{
                if(confirm(l[10]))try{load(slot)}catch{status.textContent=l[13]}
            },!snapshot),button(l[6],()=>exportSave(snapshot),!snapshot));
            row.append(title,meta,actions);
            return row;
        }));
    }
    function button(text,action,disabled){
        const el=document.createElement('button');
        el.type='button';el.textContent=text;el.onclick=action;el.disabled=disabled;
        return el;
    }
    function connect(){
        const file=$('menuSaveFile');
        const status=$('menuSaveStatus');
        $('menuImport').onclick=()=>file.click();
        $('menuExportCurrent').onclick=()=>{
            try{const save=capture();if(save)exportSave(save)}catch{status.textContent=labelsFor()[12]}
        };
        file.onchange=async()=>{
            const picked=file.files?.[0];
            file.value='';
            if(!picked)return;
            const l=labelsFor();
            let save;
            try{
                if(picked.size>4_000_000)throw Error('size');
                save=normalize(parse(await picked.text()));
            }catch{status.textContent=l[12];return}
            if(confirm(l[10]))try{load(JSON.stringify(save))}catch{status.textContent=l[13]}
        };
        window.addEventListener('pagehide',()=>{
            if(restoring||storage.getItem('metroStart')==='1')return;
            const resume={clock:storage.getItem('metroClock'),day:s.day,passengerSave:window.metroPassengers?.snapshot(),
                fleetRuntime:window.metroFleetLive?.runtimeSnapshot()};
            storage.setItem(runtimeKey,JSON.stringify(resume));
            autosave();
        });
        setInterval(()=>{if($('mainMenu').hidden)autosave()},30000);
        panel();
    }
    function restoreRuntime(economy){
        try{
            const resume=parse(localStorage.getItem(runtimeKey));
            localStorage.removeItem(runtimeKey);
            if(resume?.day===economy.day&&resume.clock===storage.getItem('metroClock')&&!economy.passengerSave){
                economy.passengerSave=resume.passengerSave;
                economy.fleetRuntime=resume.fleetRuntime;
            }
        }catch{}
    }
    window.metroSaves={restoreRuntime,connect,panel,autosave,keys};
    restorePending();
})();
