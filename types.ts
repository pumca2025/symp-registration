
export interface EventOption {
    id: string;
    name: string;
}

export interface Participant {
    id: string;
    name: string;
    morningEvent: string | null;
    eveningEvent: string | null;
}

export interface ParticipantErrors {
    name?: string;
    events?: string;
}

export interface Errors {
    teamName?: string;
    participants?: {
        [participantId: string]: ParticipantErrors;
    };
    eventCounts?: {
        [eventId: string]: string;
    };
}
