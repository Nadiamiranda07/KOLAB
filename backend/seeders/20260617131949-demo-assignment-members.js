'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('assignment_members', [
      {
        nim: '13521001',
        name: 'Alice Johnson',
        role: 'Cloud Architect / Backend Developer',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nim: '13521002',
        name: 'Bob Smith',
        role: 'Frontend Developer / UI Designer',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nim: '13521003',
        name: 'Charlie Brown',
        role: 'DevOps Engineer / System Administrator',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('assignment_members', null, {});
  }
};
