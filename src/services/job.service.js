import Job from '../models/Job.js';

/*
 Simple job queue that persists to DB.
 Worker will poll for PENDING jobs.
*/

export async function createJob(type, payload) {
  return Job.create({ type, payload });
}
