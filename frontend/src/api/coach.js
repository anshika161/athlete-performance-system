import client from './client'

export const addFeedback    = (athleteId, data)       => client.post(`/athletes/${athleteId}/coach-feedback`, data)
export const getFeedback    = (athleteId)             => client.get(`/athletes/${athleteId}/coach-feedback`)
export const deleteFeedback = (athleteId, feedbackId) => client.delete(`/athletes/${athleteId}/coach-feedback/${feedbackId}`)
