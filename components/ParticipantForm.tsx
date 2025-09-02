
import React from 'react';
import type { Participant, EventOption, ParticipantErrors } from '../types';
import EventSelector from './EventSelector';

interface ParticipantFormProps {
    participant: Participant;
    participantIndex: number;
    onChange: (participant: Participant) => void;
    morningEvents: EventOption[];
    eveningEvents: EventOption[];
    fullEventIds: string[];
    errors?: ParticipantErrors;
}

const ParticipantForm: React.FC<ParticipantFormProps> = ({
    participant,
    participantIndex,
    onChange,
    morningEvents,
    eveningEvents,
    fullEventIds,
    errors,
}) => {
    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange({ ...participant, name: e.target.value });
    };

    const handleEventChange = (category: 'morning' | 'evening', eventId: string | null) => {
        if (category === 'morning') {
            onChange({ ...participant, morningEvent: eventId });
        } else {
            onChange({ ...participant, eveningEvent: eventId });
        }
    };

    return (
        <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 shadow-sm">
            <h3 className="font-bold text-lg text-gray-800 mb-4">Participant #{participantIndex + 1}</h3>
            <div className="space-y-4">
                <div>
                    <label htmlFor={`participant-name-${participant.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name
                    </label>
                    <input
                        type="text"
                        id={`participant-name-${participant.id}`}
                        value={participant.name}
                        onChange={handleNameChange}
                        placeholder="e.g., Jane Doe"
                        className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 transition-colors ${
                            errors?.name
                                ? 'border-red-500 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500'
                                : 'border-gray-300 placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500'
                        }`}
                    />
                    {errors?.name && <p className="mt-2 text-sm text-red-600">{errors.name}</p>}
                </div>
                <EventSelector
                    id={`morning-event-${participant.id}`}
                    label="Morning Event"
                    events={morningEvents}
                    selectedValue={participant.morningEvent}
                    onChange={(eventId) => handleEventChange('morning', eventId)}
                    fullEventIds={fullEventIds}
                />
                <EventSelector
                    id={`evening-event-${participant.id}`}
                    label="Evening Event"
                    events={eveningEvents}
                    selectedValue={participant.eveningEvent}
                    onChange={(eventId) => handleEventChange('evening', eventId)}
                    fullEventIds={fullEventIds}
                />
            </div>
        </div>
    );
};

export default ParticipantForm;
