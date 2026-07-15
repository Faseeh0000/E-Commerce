import getAgenda from "../config/agenda.js ";
import { definePromotionJobs } from "./promotion.jobs.js";
import  jobs from "./cart.jobs.js";
const {defineCartJobs, defineOrderJobs } = jobs;

const startAgenda = async () => {
  const agenda = getAgenda();

  definePromotionJobs(agenda);
  defineCartJobs(agenda);
  defineOrderJobs(agenda);

  await agenda.start();

  await agenda.every('6 hours', 'abandonedCartReminder');
  await agenda.every('1 hour', 'cancelUnpaidOrders');

  console.log('Agenda jobs started');
  return agenda;
};

export default startAgenda;
