// models/experienceJson.ts
import { DataTypes, Op } from "sequelize";
import sequelize from "../config/database";
import City from "./city";

const populateCityAndCountry = async (instance: any) => {
  if (!instance) return;
  // if already set, nothing to do
  if (instance.cityid && instance.countryid) return;

  const payload = instance.data || {};
  const cityName = payload.city || payload.cityname || null;
  const countryName = payload.country || payload.countryname || null;

  if (!cityName && !countryName) return;

  // Build dynamic where clause
  const where: any = {};
  if (cityName) where.cityname = { [Op.iLike]: cityName };
  if (countryName) where.countryname = { [Op.iLike]: countryName };

  try {
    const found = await City.findOne({ where });
    if (found) {
      // assign ids only when missing
      if (!instance.cityid && (found as any).cityid) instance.cityid = (found as any).cityid;
      if (!instance.countryid && (found as any).countryid) instance.countryid = (found as any).countryid;
    }
  } catch (err) {
    // swallow errors here to avoid blocking creation; they will surface if needed
    // (optional: log the error)
  }
};

const ExperienceJson = sequelize.define("experienceJson", {
  data: {
    type: DataTypes.JSONB,
    allowNull: false,
  },
  cityid: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      // Use table name string to avoid circular model import / cache lookup issues
      model: "cities",
      key: "cityid",
    },
  },
  countryid: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  timestamps: true,
  hooks: {
    beforeCreate: async (instance: any) => {
      await populateCityAndCountry(instance);
    },
    beforeUpdate: async (instance: any) => {
      await populateCityAndCountry(instance);
    },
    beforeBulkCreate: async (instances: any[]) => {
      for (const inst of instances) {
        await populateCityAndCountry(inst);
      }
    },
  },
});

// Relations
ExperienceJson.belongsTo(City, { foreignKey: "cityid", as: "ville" });
// ⚠️ Keep hasMany if you want reverse lookups, but it’s optional:
City.hasMany(ExperienceJson, { foreignKey: "cityid" });

export default ExperienceJson;
