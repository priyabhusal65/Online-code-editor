'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Collaboration extends Model {
    static associate(models) {
      Collaboration.belongsTo(models.User, { foreignKey: 'userId' });
      Collaboration.belongsTo(models.Project, { foreignKey: 'projectId' });
    }
  }

  Collaboration.init({
    projectId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('viewer', 'editor'),
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Collaboration',
    tableName: 'Collaborations',
    timestamps: true
  });

  return Collaboration;
};
