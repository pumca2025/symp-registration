
import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Participant, Errors, EventOption } from './types';
import { MAX_TEAM_MEMBERS, MIN_TEAM_MEMBERS, MORNING_EVENTS, EVENING_EVENTS } from './constants';
import { useFormValidation } from './hooks/useFormValidation';
import { generateTeamMotto } from './services/geminiService';

import Header from './components/Header';
import TeamInfoForm from './components/TeamInfoForm';
import ParticipantForm from './components/ParticipantForm';
import SubmissionSummary from './components/SubmissionSummary';
import { ExclamationTriangleIcon } from './components/icons/ExclamationTriangleIcon';

const App: React.FC = () => {
    const [teamName, setTeamName] = useState<string>('');
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [teamMotto, setTeamMotto] = useState<string>('');
    const [submissionError, setSubmissionError] = useState<string | null>(null);

    const { errors, fullEventIds, validateForm } = useFormValidation(teamName, participants);

    const handleMemberCountChange = (count: number) => {
        const newCount = Math.max(MIN_TEAM_MEMBERS, Math.min(MAX_TEAM_MEMBERS, count));
        const currentCount = participants.length;

        if (newCount > currentCount) {
            const newParticipants: Participant[] = Array.from({ length: newCount - currentCount }, () => ({
                id: uuidv4(),
                name: '',
                morningEvent: null,
                eveningEvent: null,
            }));
            setParticipants(prev => [...prev, ...newParticipants]);
        } else if (newCount < currentCount) {
            setParticipants(prev => prev.slice(0, newCount));
        }
    };

    const handleParticipantChange = useCallback((updatedParticipant: Participant) => {
        setParticipants(prev =>
            prev.map(p => (p.id === updatedParticipant.id ? updatedParticipant : p))
        );
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmissionError(null);
        if (!validateForm()) {
            setSubmissionError('Please fix the errors before submitting.');
            return;
        }

        setIsSubmitting(true);
        try {
            const motto = await generateTeamMotto(teamName, participants, [...MORNING_EVENTS, ...EVENING_EVENTS]);
            setTeamMotto(motto);
            setIsSubmitted(true);
        } catch (error) {
            console.error("Failed to generate team motto:", error);
            setSubmissionError("There was an issue with the AI service. Please try submitting again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 font-sans">
            <Header />
            <main className="bg-white rounded-xl shadow-2xl overflow-hidden mt-8">
                {isSubmitted ? (
                    <SubmissionSummary
                        teamName={teamName}
                        participants={participants}
                        teamMotto={teamMotto}
                    />
                ) : (
                    <form onSubmit={handleSubmit} className="p-6 sm:p-8 lg:p-10" noValidate>
                        <TeamInfoForm
                            teamName={teamName}
                            memberCount={participants.length}
                            onTeamNameChange={setTeamName}
                            onMemberCountChange={handleMemberCountChange}
                            error={errors.teamName}
                        />

                        <hr className="my-8 border-gray-200" />

                        {participants.length > 0 && (
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">Participant Details</h2>
                                <p className="text-gray-600 mb-6">Enter each participant's name and select their events. A participant can join one morning and one evening event.</p>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
                                    {participants.map((participant, index) => (
                                        <ParticipantForm
                                            key={participant.id}
                                            participant={participant}
                                            participantIndex={index}
                                            onChange={handleParticipantChange}
                                            morningEvents={MORNING_EVENTS}
                                            eveningEvents={EVENING_EVENTS}
                                            fullEventIds={fullEventIds}
                                            errors={errors.participants?.[participant.id]}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {Object.keys(errors.eventCounts || {}).length > 0 && (
                             <div className="mt-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
                                <div className="flex">
                                    <div className="flex-shrink-0">
                                        <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="text-sm font-medium text-red-800">Event Capacity Exceeded</h3>
                                        <div className="mt-2 text-sm text-red-700">
                                            <ul className="list-disc pl-5 space-y-1">
                                                {Object.entries(errors.eventCounts || {}).map(([eventId, message]) => {
                                                    const event = [...MORNING_EVENTS, ...EVENING_EVENTS].find(e => e.id === eventId);
                                                    return <li key={eventId}><strong>{event?.name}:</strong> {message}</li>
                                                })}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}


                        <div className="mt-10 pt-6 border-t border-gray-200 flex flex-col items-center">
                             {submissionError && (
                                <div className="mb-4 text-center text-red-600 font-medium flex items-center">
                                    <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
                                    {submissionError}
                                </div>
                            )}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full sm:w-auto bg-indigo-600 text-white font-bold py-3 px-12 rounded-lg shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50 transition-all duration-300 ease-in-out disabled:bg-gray-400 disabled:cursor-not-allowed transform hover:scale-105"
                            >
                                {isSubmitting ? 'Generating Motto & Submitting...' : 'Register Team'}
                            </button>
                        </div>
                    </form>
                )}
            </main>
             <footer className="text-center mt-8 text-sm text-gray-500">
                <p>&copy; {new Date().getFullYear()} Team Event Registrar. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default App;
