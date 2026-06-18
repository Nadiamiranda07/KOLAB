'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('assignment_members', [
      {
        nim: '102022300070',
        name: 'Nadia Miranda',
        role: 'Project Manager & Cloud Architect',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nim: '102022300039',
        name: 'Farisa Huwaida',
        role: 'Frontend Developer',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nim: '102022330193',
        name: 'Amanda Zuhra A',
        role: 'Backend Developer & DevOps',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('assignment_members', null, {});
  }
};
