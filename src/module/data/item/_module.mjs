import ArmorModel from "./armor.mjs";
import CarriedModel from "./carried.mjs";
import FeatModel from "./feat.mjs";
import IngredientModel from "./ingredient.mjs";
import ItemModel from "./item.mjs";
import KinModel from "./kin.mjs";
import SpellModel from "./spell.mjs";
import WayModel from "./way.mjs";
import WeaponModel from "./weapon.mjs";

const config = {
  item: ItemModel,
  ingredient: IngredientModel,
  weapon: WeaponModel,
  armor: ArmorModel,
  way: WayModel,
  kin: KinModel,
  feat: FeatModel,
  spell: SpellModel,
};

export { ArmorModel, CarriedModel, FeatModel, IngredientModel, KinModel, ItemModel, SpellModel, WayModel, WeaponModel, config };
