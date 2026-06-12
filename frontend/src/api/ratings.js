import client from './client'

export const saveRating   = (athleteId, data)        => client.post(`/athletes/${athleteId}/ratings`, data)
export const getRatings   = (athleteId, params)      => client.get(`/athletes/${athleteId}/ratings`, { params })
export const deleteRating = (athleteId, ratingId)    => client.delete(`/athletes/${athleteId}/ratings/${ratingId}`)
