import { getAdvantageMode, getRollOutcome } from "../helpers/rolls.mjs";
import { systemPath } from "../constants.mjs";

/**
 * Twilight Sword actors: ability rolls and their chat message.
 */
export default class TSActor extends foundry.documents.Actor {
  /**
   * Sets a condition, including re-enabling a marker disabled in the Effects tab.
   * @param {string} conditionId    The registered status ID.
   * @param {boolean} active    The requested status.
   */
  async setConditionActive(conditionId, active) {
    if (active && !this.statuses.has(conditionId)) {
      // Core's forced-active toggle leaves an existing disabled effect disabled.
      const disabled = this.effects.find((effect) =>
        effect.disabled && (effect.statuses.size === 1) && effect.statuses.has(conditionId),
      );
      if (disabled) {
        await disabled.update({ disabled: false });
        return;
      }
    }
    await this.toggleStatusEffect(conditionId, { active });
  }

  /**
   * Lists the automatic sources of Disadvantage for an ability roll.
   * @param {string} key    The ability key.
   * @returns {string[]}    Localized names for the dialog and chat card.
   */
  getAbilityDisadvantageSources(key) {
    const sources = [];
    if (this.system.encumbered) sources.push(game.i18n.localize("TS.Inventory.encumbered"));
    for (const [conditionKey, condition] of Object.entries(CONFIG.TS.conditions)) {
      if (condition.disadvantageAbilities?.includes(key) && this.statuses.has(condition.statusId ?? conditionKey)) {
        sources.push(condition.label);
      }
    }
    return sources;
  }

  /**
   * Rolls an ability check and posts the result to chat. The rules for roll modes and critical values are
   * defined in `config.mjs`. Encumbrance and active conditions can impose disadvantage.
   *
   * @param {string} key                       The key of the ability, such as "str".
   * @param {object} [options]                 Options for the roll.
   * @param {boolean} [options.advantage]      Whether the roll has advantage.
   * @param {boolean} [options.disadvantage]   Whether the roll has disadvantage.
   * @param {number} [options.modifier]        A modifier to the target number, limited to the maximum in config.
   * @param {string} [options.weaponName]      The weapon to name in chat.
   * @param {boolean} [options.thrown]         Whether to mark this as a thrown weapon check.
   * @returns {Promise<object>} The evaluated roll, the die rolled, the target number and the outcome key.
   */
  async rollAbility(key, { advantage = false, disadvantage = false, modifier = 0, weaponName, thrown = false } = {}) {
    const { abilityRoll, rollModes } = CONFIG.TS;

    const sources = this.getAbilityDisadvantageSources(key);
    const advantageMode = getAdvantageMode({ advantage, disadvantage: disadvantage || (sources.length > 0) });
    const clampedModifier = Math.clamp(modifier, -abilityRoll.maxModifier, abilityRoll.maxModifier);
    const abilityValue = this.system.abilities[key].value;
    const target = abilityValue + clampedModifier;

    const roll = await new Roll(rollModes[advantageMode].formula).evaluate();
    const die = roll.total;
    const rollOutcome = getRollOutcome(die, target, abilityRoll);

    await this.#postAbilityRoll(roll, {
      rollOutcome,
      weaponName,
      thrown,
      target,
      sources,
      abilityLabel: CONFIG.TS.abilities[key].label,
      outcomeLabel: game.i18n.localize(`TS.Roll.Outcome.${rollOutcome}`),
      advantageLabel: rollModes[advantageMode].label ?? null,
      die,
      abilityValue,
      modifier: clampedModifier ? clampedModifier.signedString() : null,
      isCritical: rollOutcome.startsWith("critical"),
    });

    return { roll, die, target, rollOutcome };
  }

  /* -------------------------------------------------- */

  /**
   * Renders the ability roll chat template and posts it as a chat message from this actor.
   *
   * @param {Roll} roll        The evaluated roll, shown inside the message.
   * @param {object} data      The data for the chat template.
   * @returns {Promise<ChatMessage>} The created chat message.
   */
  async #postAbilityRoll(roll, data) {
    // Custom content suppresses Foundry's default dice display, so embed it ourselves.
    const content = await foundry.applications.handlebars.renderTemplate(
      systemPath("templates/chat/ability-roll.hbs"),
      { ...data, rollHTML: await roll.render() },
    );
    return roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content,
    });
  }
}
