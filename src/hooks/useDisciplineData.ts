import React, { useState, useEffect } from 'react';
import { format, startOfDay, isSameDay } from 'date-fns';
import { DisciplineEntry, Rank, SCORING } from '../types';

const STORAGE_KEY = 'elite_discipline_data';

export function useDisciplineData() {
  const [entries, setEntries] = useState<DisciplineEntry[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    
    // Normalize existing entries to ensure they have all required fields
    return parsed.map((entry: any) => ({
      id: entry.id || crypto.randomUUID(),
      date: entry.date,
      score: entry.score || 0,
      wakeUp: { target: '06:00', actual: null, completed: false, ...entry.wakeUp },
      steps: { target: 10000, actual: 0, ...entry.steps },
      cfa: { sessions: [], totalMinutes: 0, target: 150, ...entry.cfa },
      workout: { sessions: [], totalMinutes: 0, target: 60, selectedExercises: [], ...entry.workout },
      reading: { sessions: [], totalMinutes: 0, target: 30, ...entry.reading },
      noJunkFood: entry.noJunkFood !== undefined ? entry.noJunkFood : true,
      instagramMinutes: entry.instagramMinutes || 0,
      faceNeckExercises: { completed: false, minutes: 0, target: 10, ...entry.faceNeckExercises },
      mentalDiscipline: { meditationMinutes: 0, meditationTarget: 10, journalingCompleted: false, ...entry.mentalDiscipline },
      customModules: entry.customModules || {},
    }));
  });

  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const getEntryForDate = (date: Date): DisciplineEntry => {
    const dateStr = startOfDay(date).toISOString();
    const existing = entries.find(e => isSameDay(new Date(e.date), date));
    
    const defaultEntry: DisciplineEntry = {
      id: crypto.randomUUID(),
      date: dateStr,
      score: 0,
      wakeUp: { target: '06:00', actual: null, completed: false },
      steps: { target: 10000, actual: 0 },
      cfa: { sessions: [], totalMinutes: 0, target: 150 },
      workout: { sessions: [], totalMinutes: 0, target: 60, selectedExercises: [] },
      reading: { sessions: [], totalMinutes: 0, target: 30 },
      noJunkFood: true,
      instagramMinutes: 0,
      faceNeckExercises: { completed: false, minutes: 0, target: 10 },
      mentalDiscipline: { meditationMinutes: 0, meditationTarget: 10, journalingCompleted: false },
      customModules: {},
    };

    if (existing) {
      // Merge existing with defaults to ensure new fields are present
      return {
        ...defaultEntry,
        ...existing,
        wakeUp: { ...defaultEntry.wakeUp, ...existing.wakeUp },
        steps: { ...defaultEntry.steps, ...existing.steps },
        cfa: { ...defaultEntry.cfa, ...existing.cfa },
        workout: { ...defaultEntry.workout, ...existing.workout },
        reading: { ...defaultEntry.reading, ...existing.reading },
        faceNeckExercises: { ...defaultEntry.faceNeckExercises, ...existing.faceNeckExercises },
        mentalDiscipline: { ...defaultEntry.mentalDiscipline, ...existing.mentalDiscipline },
        customModules: { ...defaultEntry.customModules, ...existing.customModules },
      };
    }

    return defaultEntry;
  };

  const updateEntry = (updatedEntry: DisciplineEntry) => {
    // Calculate Score
    let score = 0;
    
    // Wake up
    if (updatedEntry.wakeUp.completed) score += SCORING.WAKE_UP.SUCCESS;
    else if (updatedEntry.wakeUp.actual !== null) score += SCORING.WAKE_UP.FAILURE;

    // Steps
    const stepsRatio = updatedEntry.steps.actual / updatedEntry.steps.target;
    if (stepsRatio >= 1.2) score += 20; // Bonus for 120%+
    else if (stepsRatio >= 1.0) score += 15; // Target met
    else if (stepsRatio >= 0.7) score += 5; // Partial
    else score -= 15; // Failure

    // CFA
    const cfaRatio = updatedEntry.cfa.totalMinutes / updatedEntry.cfa.target;
    if (cfaRatio >= 1.2) score += 40; // Bonus
    else if (cfaRatio >= 1.0) score += 30; // Target met
    else if (cfaRatio >= 0.5) score += 10; // Partial
    else if (updatedEntry.cfa.totalMinutes === 0) score -= 30; // Failure

    // Workout
    const workoutRatio = updatedEntry.workout.totalMinutes / updatedEntry.workout.target;
    if (workoutRatio >= 1.2) score += 30; // Bonus
    else if (workoutRatio >= 1.0) score += 20; // Target met
    else if (workoutRatio >= 0.5) score += 5; // Partial
    else if (updatedEntry.workout.totalMinutes === 0) score -= 20; // Failure

    // Reading
    const readingRatio = updatedEntry.reading.totalMinutes / updatedEntry.reading.target;
    if (readingRatio >= 1.0) score += 10;
    else if (readingRatio >= 0.5) score += 3;
    else score -= 5;

    // No Junk Food
    if (updatedEntry.noJunkFood) score += SCORING.NO_JUNK_FOOD.SUCCESS;
    else score += SCORING.NO_JUNK_FOOD.FAILURE;

    // Instagram
    const instaLimit = SCORING.INSTAGRAM.LIMIT;
    if (updatedEntry.instagramMinutes <= instaLimit * 0.5) score += 15; // High discipline bonus
    else if (updatedEntry.instagramMinutes <= instaLimit) score += 10;
    else score -= 15;

    // Face & Neck Exercises
    if (updatedEntry.faceNeckExercises.completed && updatedEntry.faceNeckExercises.minutes >= updatedEntry.faceNeckExercises.target) {
      score += SCORING.FACE_NECK.SUCCESS;
    }

    // Mental Discipline
    if (updatedEntry.mentalDiscipline.meditationMinutes >= updatedEntry.mentalDiscipline.meditationTarget) {
      score += SCORING.MENTAL.SUCCESS / 2;
    }
    if (updatedEntry.mentalDiscipline.journalingCompleted) {
      score += SCORING.MENTAL.SUCCESS / 2;
    }

    updatedEntry.score = score;

    setEntries(prev => {
      const index = prev.findIndex(e => isSameDay(new Date(e.date), new Date(updatedEntry.date)));
      if (index >= 0) {
        const newEntries = [...prev];
        newEntries[index] = updatedEntry;
        return newEntries;
      }
      return [...prev, updatedEntry];
    });
  };

  const currentEntry = getEntryForDate(currentDate);

  const getRank = (score: number): Rank => {
    if (score >= 140) return Rank.RELENTLESS;
    if (score >= 110) return Rank.ELITE;
    if (score >= 70) return Rank.FOCUSED;
    if (score >= 30) return Rank.AVERAGE;
    return Rank.UNDISCIPLINED;
  };

  return {
    currentEntry,
    updateEntry,
    entries,
    getRank,
    currentDate,
    setCurrentDate
  };
}
