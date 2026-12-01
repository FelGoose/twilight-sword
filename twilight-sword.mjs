import * as apps from "./src/module/apps/_module.mjs";
import * as dataModels from "./src/module/data/_module.mjs";
import * as documents from "./src/module/documents/_module.mjs";
import { systemID, systemPath } from "./src/module/constants.mjs";
import TS from "./src/module/config.mjs";
import { localizeHelper } from "./src/module/helpers/utils.mjs";

Hooks.once("init", () => {
  CONFIG.TS = TS;

  for (const [key, condition] of Object.entries(TS.conditions)) {
    const id = condition.statusId ?? key;
    const status = CONFIG.statusEffects[id];
    if (status) {
      status.name = condition.label;
    } else {
      CONFIG.statusEffects[id] = {
        id,
        name: condition.label,
        img: condition.img,
        hud: { actorTypes: ["champion"] },
      };
    }
  }

  // Assign document classes
  for (const docCls of Object.values(documents)) {
    CONFIG[docCls.documentName].documentClass = docCls;
  }

  Object.assign(CONFIG.Actor.dataModels, dataModels.Actor.config);
  Object.assign(CONFIG.Item.dataModels, dataModels.Item.config);

  CONFIG.Actor.defaultType = "champion";

  // Token bars: max is derived, so Foundry cannot find these bars in the schema
  CONFIG.Actor.trackableAttributes = {
    champion: {
      bar: ["hearts", "stamina"],
      value: [],
    },
  };

  foundry.applications.handlebars.loadTemplates([
    systemPath("templates/actor/parts/identity.hbs"),
    systemPath("templates/actor/parts/stats.hbs"),
    systemPath("templates/actor/parts/equipment.hbs"),
    systemPath("templates/actor/parts/equipment-card.hbs"),
    systemPath("templates/actor/parts/equipment-pair.hbs"),
    systemPath("templates/actor/parts/inventory.hbs"),
    systemPath("templates/actor/parts/feats.hbs"),
  ]);

  // Document Sheets
  foundry.documents.collections.Actors.registerSheet(systemID, apps.Actor.TSActorSheet, {
    makeDefault: true, label: "TS.Sheets.Labels.actorSheet",
  });
  foundry.documents.collections.Actors.registerSheet(systemID, apps.Actor.TSChampionSheet, {
    makeDefault: true, label: "TS.Sheets.Labels.championSheet", types: ["champion"],
  });
  foundry.documents.collections.Items.registerSheet(systemID, apps.Item.TSItemSheet, {
    makeDefault: true, label: "TS.Sheets.Labels.itemSheet",
  });
});

Hooks.once("i18nInit", () => {
  // Localizing the system's CONFIG object
  localizeHelper(CONFIG.TS);
});
