import TS from "../../config.mjs";

/** Data model for a player-created spell. */
export default class SpellModel extends foundry.abstract.TypeDataModel {
  /** @inheritdoc */
  static LOCALIZATION_PREFIXES = ["TS.Spell"];

  /** @inheritdoc */
  static defineSchema() {
    const { HTMLField, StringField, BooleanField } = foundry.data.fields;
    const requiredChoice = { required: true, blank: false };
    return {
      description: new HTMLField(),
      castingAbility: new StringField({ ...requiredChoice, choices: TS.spellAbilities, initial: "none" }),
      range: new StringField({ ...requiredChoice, choices: TS.spellRanges, initial: "close" }),
      duration: new StringField({ ...requiredChoice, choices: TS.spellDurations, initial: "instant" }),
      rounds: new StringField({ blank: false, initial: "1", validate: (value) => Roll.validate(value) }),
      damage: new StringField({ initial: "", validate: (value) => !value || Roll.validate(value) }),
      expended: new BooleanField(),
    };
  }

  /** A spell with a damage formula counts as an attack. */
  get isAttack() {
    return Boolean(this.damage);
  }

  /** Damaging spells at Near or Far range count as ranged attacks. */
  get isRangedAttack() {
    return this.isAttack && ["near", "far"].includes(this.range);
  }
}
