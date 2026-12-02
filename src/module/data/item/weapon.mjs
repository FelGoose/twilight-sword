import CarriedModel from "./carried.mjs";
import TS from "../../config.mjs";

/**
 * Data model for weapons and shields.
 */
export default class WeaponModel extends CarriedModel {
  /**
   * Finds the ability for a normal or thrown weapon check.
   * @param {boolean} [thrown]   Whether the player chose to throw the weapon.
   * @returns {string} The ability key.
   */
  getRollAbility(thrown = false) {
    const mode = thrown && this.feats.has("thrown") ? "thrown" : this.kind;
    const { ability, finesse } = TS.weaponRollAbilities[mode];
    return finesse && this.feats.has("finesse") ? finesse : ability;
  }

  /** @inheritdoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TS.Weapon"];

  /* -------------------------------------------------- */

  /** @inheritdoc */
  static defineSchema() {
    return {
      ...super.defineSchema(),
      kind: new foundry.data.fields.StringField({
        choices: TS.weaponKinds,
        initial: "melee",
      }),
      range: new foundry.data.fields.StringField({
        choices: TS.ranges,
        initial: "close",
      }),
      damage: new foundry.data.fields.StringField({
        initial: "1d4",
        validate: (value) => Roll.validate(value),
      }),
      feats: new foundry.data.fields.SetField(
        new foundry.data.fields.StringField({ choices: TS.weaponFeats }),
      ),
    };
  }
}
