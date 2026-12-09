(() => {
    const serviceInterval=120_000_000;
    const mileage=v=>Math.max(0,Number(v.odometer)||0);
    const sinceService=v=>Math.max(0,mileage(v)-(Number(v.lastServiceAt)||0));
    const condition=v=>Math.max(0,Math.min(100,Number.isFinite(Number(v.condition))?Number(v.condition):100));
    const due=v=>sinceService(v)>=serviceInterval;
    function status(v){
        const c=condition(v);
        return c<20?'critical':c<45?'repair':c<75?'worn':due(v)?'service':'good';
    }
    function match(v,tab){
        const c=condition(v);
        return tab==='service'?c>=45&&(c<100||due(v)):tab==='repair'?c<45:tab==='upgrade'?!v.upgrade:true;
    }
    function drive(v,m,meters){
        const before=Math.max(0,sinceService(v)-serviceInterval);
        v.odometer=mileage(v)+meters;
        const overdue=Math.max(0,sinceService(v)-serviceInterval)-before;
        if(overdue>0)v.condition=Math.max(0,condition(v)-overdue/1000*.002*metroDepots.stats(s,m.kind).wear/.35);
    }
    function repairCost(v,m){
        const deterioration=(100-condition(v))*.002;
        const scheduled=due(v)?.012:0;
        return Math.ceil(m.price*Math.max(deterioration,scheduled)*metroDepots.stats(s,m.kind).repair);
    }
    function repair(v){
        v.condition=100;
        v.lastServiceAt=mileage(v);
    }
    function migrate(fleet,serial){
        let next=Math.max(0,Number(serial)||0,...fleet.map(v=>Number.isSafeInteger(v.number)&&v.number>0?v.number:0));
        const seen=new Set();
        for(const v of fleet){
            if(!Number.isSafeInteger(v.number)||v.number<=0||seen.has(v.number))v.number=++next;
            seen.add(v.number);
            v.odometer=mileage(v);
            v.lastServiceAt=Math.max(0,Math.min(v.odometer,Number(v.lastServiceAt)||0));
        }
        return next;
    }
    window.metroFleetRules={condition,status,match,repairCost,migrate,mileage,due,drive,repair,serviceInterval};
})();
