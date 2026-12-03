/**
 * Data model for a player-created feat.
 */
export default class FeatModel extends foundry.abstract.TypeDataModel {
  /** @inheritdoc */
  static LOCALIZATION_PREFIXES = ["TS.Feat"];

  /** @inheritdoc */
  static defineSchema() {
    return {
      description: new foundry.data.fields.HTMLField(),
      resourceCost: new foundry.data.fields.StringField(),
    };
  }
}
