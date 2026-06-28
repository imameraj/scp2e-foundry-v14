
Hooks.once("init", () => {
  class SCP2eSheet extends ActorSheet {
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions,{
        classes:["scp2e","sheet","actor"],
        width:1000,
        height:800,
        tabs:[{navSelector:".tabs", contentSelector:".content", initial:"attributes"}]
      });
    }
    get template() { return "modules/scp2e-sheet/templates/actor-sheet.html"; }
    async getData() {
      const data = await super.getData();
      data.system = this.actor.system;
      return data;
    }
    activateListeners(html){
      super.activateListeners(html);
      html.find(".scp-roll").click(async ev=>{
        const attr = ev.currentTarget.dataset.attr;
        const dice = this.actor.system[attr]?.dice || [6,6];
        let results=[];
        async function rollDie(size){
          const r = await (new Roll(`1d${size}`)).evaluate();
          const v=r.total; results.push(v);
          if(v===size && size<20){
            const next={6:8,8:10,10:12,12:20,20:20}[size];
            await rollDie(next);
          }
        }
        for(const d of dice){ if(d) await rollDie(Number(d)); }
        results.sort((a,b)=>b-a);
        const total=(results[0]||0)+(results[1]||0);
        ChatMessage.create({content:`<h2>${attr.toUpperCase()}</h2><p>Rolls: ${results.join(", ")}</p><p>Total: <b>${total}</b></p>`});
      });
    }
  }
  Actors.unregisterSheet("core", ActorSheet);
  Actors.registerSheet("scp2e-sheet", SCP2eSheet, {makeDefault:false, label:"SCP 2e Sheet"});
});
