import { ConnectionMethod, Expert, GeoLocation } from '../types/EduTech';

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Ranks experts according to EduTech priority order:
 * 1. Subject expertise
 * 2. Expert availability
 * 3. Student ratings
 * 4. Price affordability
 * 5. Distance for in-person sessions
 */
export function rankExperts({
  experts,
  subject = '',
  topic = '',
  method = '',
  studentLocation = { lat: 12.971, lng: 77.601, area: 'Ashok Nagar, Bengaluru', city: 'Bengaluru' },
  onlyVerified = true
}: {
  experts: Expert[];
  subject?: string;
  topic?: string;
  method?: ConnectionMethod | '';
  studentLocation?: GeoLocation;
  onlyVerified?: boolean;
}): Expert[] {
  const subjLower = subject.trim().toLowerCase();
  const topicLower = topic.trim().toLowerCase();

  return experts
    .filter((exp) => !onlyVerified || exp.verificationStatus === 'Verified')
    .map((exp) => {
      const distanceKm = haversineKm(
        studentLocation.lat,
        studentLocation.lng,
        exp.location.lat,
        exp.location.lng
      );

      // 1. Subject expertise (0-50)
      let expertiseScore = 0;
      if (subjLower) {
        if (exp.primarySubject.toLowerCase() === subjLower) expertiseScore += 40;
        else if (exp.specializations.some((s) => s.toLowerCase() === subjLower)) expertiseScore += 28;
      } else {
        expertiseScore += 22;
      }

      if (topicLower) {
        const topicHit = exp.topics.some(
          (t) => t.toLowerCase().includes(topicLower) || topicLower.includes(t.toLowerCase())
        );
        if (topicHit) expertiseScore += 10;
      }

      if (method && exp.methods.includes(method)) {
        expertiseScore += 5;
      }

      // 2. Availability (0-25)
      const availScore = exp.availability === 'online' ? 25 : exp.availability === 'busy' ? 10 : 0;

      // 3. Student ratings (0-15)
      const ratingScore = (exp.rating || 4.0) * 3;

      // 4. Price affordability (0-10)
      const affordabilityScore = Math.max(0, 10 - (exp.pricePerMin - 12) * 0.35);

      // 5. Distance proximity (0-8)
      const distanceWeight = method === 'in-person' ? 2.0 : 0.8;
      const distanceScore = Math.max(0, 8 - distanceKm * distanceWeight);

      const matchScore = Math.min(
        99,
        Math.round(expertiseScore + availScore + ratingScore + affordabilityScore + distanceScore)
      );

      return {
        ...exp,
        distanceKm,
        matchScore
      };
    })
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
}
