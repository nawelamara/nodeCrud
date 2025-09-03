import { DataTypes } from "sequelize";
import sequelize from "../config/database";

const BookingJson = sequelize.define("bookingJson", {
  data: {
    type: DataTypes.JSONB,
    allowNull: false,
    get() {
      const data = this.getDataValue('data');
      return {
        ...data,
        experienceId: data.experienceId,
        userId: data.userId,
        participants: data.participants || data.nombreParticipants || 1,
        dateReservation: data.dateReservation || new Date().toISOString().split('T')[0],
        additionalDetails: data.additionalDetails || {},
      };
    },
    set(value) {
      const v = value as Record<string, any>;
      this.setDataValue('data', {
        ...v,
        participants: v.participants || v.nombreParticipants || 1,
        dateReservation: v.dateReservation || new Date().toISOString().split('T')[0],
      });
    },
  },
}, {
  freezeTableName: true,
});

export default BookingJson;