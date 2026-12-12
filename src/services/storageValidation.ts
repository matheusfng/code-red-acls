import { z } from 'zod';

const seconds = z.number().int().nonnegative().max(7 * 24 * 3600);
const id = z.string().min(1).max(128);
const text = z.string().min(1).max(200);
const date = z.string().datetime({ offset: true }).refine(value => Number.isFinite(Date.parse(value)));
const settings = z.object({
  soundProfile: z.enum(['normal','vibration','silent']),
  protocol: z.enum(['AHA_2025','ERC_2021','CUSTOM']),
  userRole: z.enum(['medico','enfermeiro','tecnico','estudante']),
  cycleLength: z.number().int().positive().max(3600),
  epinephrineInterval: z.number().int().positive().max(3600),
  pulseCheckDuration: z.number().int().positive().max(60),
  enableHaptics: z.boolean(), enableNotifications: z.boolean(),
  darkMode: z.boolean(), language: z.enum(['pt','en']),
}).strict();
const medication = z.object({id,name:text,time:date,totalTime:seconds}).strict();
const shock = z.object({id,type:z.enum(['Desfibrilação','Cardioversão']),time:date,totalTime:seconds,cycle:z.number().int().positive().max(10000)}).strict();
const checklist = z.object({id,text,checked:z.boolean()}).strict();
const session = z.object({
  id, startTime:date, endTime:date.optional(),
  arrestType:z.enum(['Assistolia','TV_SP','FV_TV','AESP']),
  outcome:z.enum(['RCE','OBITO','EM_ANDAMENTO']),
  totalTime:seconds, cycleCount:z.number().int().nonnegative().max(10000),
  medications:z.array(medication).max(10000), shocks:z.array(shock).max(10000),
  checklist:z.array(checklist).max(100), settings,
}).strict().refine(s => !s.endTime || Date.parse(s.endTime) >= Date.parse(s.startTime), {message:'Invalid session dates'});
const backup = z.object({
  version:z.literal('1.0'), exportDate:date, sessions:z.array(session).max(100),
  settings, currentSession:session.nullable(),
}).strict();

export function parseSessionBackup(json: string) {
  if (typeof json !== 'string' || json.length > 5 * 1024 * 1024) throw new Error('Backup inválido ou excede o limite');
  return backup.parse(JSON.parse(json));
}
