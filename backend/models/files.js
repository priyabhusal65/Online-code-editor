'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class File extends Model {
    static associate(models) {
      File.belongsTo(models.Project, { foreignKey: 'projectId', onDelete: 'CASCADE' });
    }
  }

  File.init(
    {
      projectId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      filename: {
        type: DataTypes.STRING,
        allowNull: false
      },
      type: {
        type: DataTypes.ENUM('html', 'css', 'js'),
        allowNull: false
      },
      code: {
        type: DataTypes.TEXT('long'),
        allowNull: false
      }
    },
    {
      sequelize,
      modelName: 'File',
      tableName: 'Files',
      timestamps: true
    }
  );

  return File;
};
