import client from './client'

export const getDisciplineScore = (athleteId) => client.get(`/athletes/${athleteId}/discipline-score`)
