'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Files', 'type', {
      type: Sequelize.ENUM('html', 'css', 'js'),
      allowNull: false,
      defaultValue: 'html'
    });

    await queryInterface.changeColumn('Files', 'code', {
      type: Sequelize.TEXT('long'),
      allowNull: false
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Files', 'type');
    await queryInterface.changeColumn('Files', 'code', {
      type: Sequelize.TEXT,
      allowNull: false
    });
  }
};
