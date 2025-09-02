
import { useState, useEffect, useCallback } from 'react';
import type { Participant, Errors } from '../types';
import { PARTICIPANTS_PER_EVENT_LIMIT } from '../constants';

export const useFormValidation = (teamName: string, participants: Participant[]) => {
    const [errors, setErrors] = useState<Errors>({});
    const [fullEventIds, setFullEventIds] = useState<string[]>([]);

    const validate = useCallback(() => {
        const newErrors: Errors = { participants: {}, eventCounts: {} };

        // 1. Validate Team Name
        if (!teamName.trim()) {
            newErrors.teamName = 'Team name is required.';
        }

        const participantNames = new Set<string>();
        const eventCounts: { [eventId: string]: number } = {};

        // 2. Validate Participants and count events
        participants.forEach(p => {
            const participantErrors: { name?: string } = {};

            // Name validation
            if (!p.name.trim()) {
                participantErrors.name = 'Participant name is required.';
            } else if (participantNames.has(p.name.trim().toLowerCase())) {
                participantErrors.name = 'Participant names must be unique.';
            } else {
                participantNames.add(p.name.trim().toLowerCase());
            }

            if (Object.keys(participantErrors).length > 0) {
                if (!newErrors.participants) newErrors.participants = {};
                newErrors.participants[p.id] = participantErrors;
            }

            // Tally event counts
            if (p.morningEvent) {
                eventCounts[p.morningEvent] = (eventCounts[p.morningEvent] || 0) + 1;
            }
            if (p.eveningEvent) {
                eventCounts[p.eveningEvent] = (eventCounts[p.eveningEvent] || 0) + 1;
            }
        });

        // 3. Check for event capacity violations
        const currentlyFullIds: string[] = [];
        for (const eventId in eventCounts) {
            if (eventCounts[eventId] > PARTICIPANTS_PER_EVENT_LIMIT) {
                if (!newErrors.eventCounts) newErrors.eventCounts = {};
                newErrors.eventCounts[eventId] = `This event has too many participants (max ${PARTICIPANTS_PER_EVENT_LIMIT}).`;
            }
            if (eventCounts[eventId] >= PARTICIPANTS_PER_EVENT_LIMIT) {
                currentlyFullIds.push(eventId);
            }
        }
        
        setErrors(newErrors);
        setFullEventIds(currentlyFullIds);

        return Object.keys(newErrors.teamName || {}).length === 0 &&
               Object.keys(newErrors.participants || {}).length === 0 &&
               Object.keys(newErrors.eventCounts || {}).length === 0;

    }, [teamName, participants]);

    useEffect(() => {
        validate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [teamName, participants]); // Re-validate whenever dependencies change

    const validateForm = () => {
        // This function is for the final submit check
        return validate();
    };


    return { errors, fullEventIds, validateForm };
};
