'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class StudyGroup extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  StudyGroup.init({
    course_name: DataTypes.STRING,
    topic: DataTypes.STRING,
    creator_name: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'StudyGroup',
    tableName: 'study_groups'
  });
  return StudyGroup;
};