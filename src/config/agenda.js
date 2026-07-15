
import { Agenda } from 'agenda';
let agendaInstance = null;

const getAgenda = () => {
  if (!agendaInstance) {
    agendaInstance = new Agenda({
      db: {
        address: process.env.MONGO_URI,
        collection: 'agendaJobs',
      },
    });
  }
  return agendaInstance;
};

 export default getAgenda;
