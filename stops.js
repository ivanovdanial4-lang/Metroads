(() => {
    const kinds = Object.freeze([0,1,2,3]);
    const colors = Object.freeze(['#ffad32','#ef5350','#a678ff','#42c9ef']);
    const typeNames = {
        ru:['Автобус','Трамвай','Троллейбус','Метро'],
        en:['Bus','Tram','Trolleybus','Metro'],
        uk:['Автобус','Трамвай','Тролейбус','Метро'],
        cs:['Autobus','Tramvaj','Trolejbus','Metro'],
        pl:['Autobus','Tramwaj','Trolejbus','Metro'],
        es:['Autobús','Tranvía','Trolebús','Metro'],
        de:['Bus','Straßenbahn','Obus','U-Bahn'],
        zh:['公交','有轨电车','无轨电车','地铁']
    };
    const name = kind => (typeNames[lang] || typeNames.en)[kind];

    function configured(value) {
        if (value === 4) return kinds;
        if (kinds.includes(value)) return [value];
        if (Array.isArray(value)) return kinds.filter(kind => value.includes(kind));
        return [];
    }

    function usedModes(routes) {
        const byStop = new Map();
        for (const route of routes || []) {
            if (!route || route.deleted || !kinds.includes(route.type)) continue;
            for (const id of route.ids || []) {
                if (!byStop.has(id)) byStop.set(id,new Set());
                byStop.get(id).add(route.type);
            }
        }
        return byStop;
    }

    function modes(value, used) {
        const built = configured(value);
        return used ? kinds.filter(kind => built.includes(kind) || used.has(kind)) : built;
    }

    function supports(value, kind, used) {
        return value == null || modes(value,used).includes(kind);
    }

    function mask(types) {
        return types.reduce((value,kind) => value | 1 << kind,0);
    }

    function addIcons(map) {
        for (let mask=1;mask<16;mask++) {
            const types = kinds.filter(kind => mask & (1 << kind));
            const canvas = document.createElement('canvas');
            canvas.width = (types.length * 22 + 4) * 2;
            canvas.height = 26 * 2;
            const ctx = canvas.getContext('2d');
            ctx.scale(2,2);
            ctx.beginPath();
            ctx.roundRect(1,1,canvas.width / 2 - 2,24,7);
            ctx.fillStyle = '#17212b';
            ctx.fill();
            ctx.strokeStyle = '#f0f3f5';
            ctx.stroke();
            for (const [i,kind] of types.entries()) {
                const x = 3 + i * 22;
                ctx.save();
                ctx.translate(x,4);
                ctx.beginPath();
                ctx.roundRect(0,0,20,18,4);
                ctx.fillStyle = colors[kind];
                ctx.fill();
                ctx.fillStyle = ctx.strokeStyle = '#151d25';
                ctx.lineCap = 'round';
                ctx.lineWidth = 1.4;
                if (kind === 3) {
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.font = 'bold 13px system-ui';
                    ctx.fillText('M',10,9);
                } else {
                    if (kind === 1 || kind === 2) {
                        ctx.beginPath();
                        if (kind === 1) {
                            ctx.moveTo(6,6);ctx.lineTo(10,2);ctx.lineTo(14,6);
                            ctx.moveTo(8,2);ctx.lineTo(12,2);
                        } else {
                            ctx.moveTo(7,6);ctx.lineTo(11,2);
                            ctx.moveTo(12,6);ctx.lineTo(16,2);
                        }
                        ctx.stroke();
                    }
                    const top = kind === 0 ? 4 : 6;
                    ctx.fillRect(4,top,12,13-top);
                    ctx.fillRect(5,13,2,2);
                    ctx.fillRect(13,13,2,2);
                    ctx.fillStyle = '#e8f4fa';
                    ctx.fillRect(5,top+1,10,3);
                }
                ctx.restore();
            }
            map.addImage('platforms-'+mask,ctx.getImageData(0,0,canvas.width,canvas.height),{pixelRatio:2});
        }
    }

    function hit(map, point) {
        if (!map.getLayer('stop-icons')) return null;
        const box=[[point.x-3,point.y-3],[point.x+3,point.y+3]];
        const features=map.queryRenderedFeatures(box,{layers:['stop-icons','stop-points']});
        let id=null, nearest=Infinity;
        for (const feature of features) {
            const center=map.project(feature.geometry.coordinates);
            const distance=Math.hypot(center.x-point.x,center.y-point.y);
            if(distance<nearest){
                nearest=distance;
                id=+feature.properties.id;
            }
        }
        return id;
    }

    window.metroStops={kinds,colors,name,usedModes,modes,supports,mask,addIcons,hit};
})();
