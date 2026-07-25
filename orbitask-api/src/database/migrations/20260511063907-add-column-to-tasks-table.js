"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.addColumn(
        "tasks",
        "reported_address",
        {
          type: Sequelize.STRING,
          allowNull: true,
          after: "ai_prediction",
        },
        { transaction },
      );

      await queryInterface.addColumn(
        "tasks",
        "reported_by",
        {
          type: Sequelize.STRING,
          allowNull: true,
          after: "reported_address",
        },
        { transaction },
      );

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    try {
      await queryInterface.removeColumn("tasks", "reported_address", {
        transaction,
      });
      await queryInterface.removeColumn("tasks", "reported_by", {
        transaction,
      });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },
};
