'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Project extends Model {
    static associate(models) {
      Project.belongsTo(models.User, { foreignKey: 'userId' });
      Project.hasMany(models.File, { foreignKey: 'projectId', onDelete: 'CASCADE' });
      Project.hasMany(models.Collaboration, { foreignKey: 'projectId', onDelete: 'CASCADE' });
    }
  }

  Project.init({
     id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Project',
    tableName: 'Projects',
    timestamps: true
  });

  return Project;
};
