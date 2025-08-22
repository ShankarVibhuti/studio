
export type Achievement = {
    name: string;
    description: string;
    icon: string;
};

export const achievements: Achievement[] = [
    {
        name: 'First Workout!',
        description: 'You logged your very first workout. The journey of a thousand miles begins with a single step!',
        icon: 'Award'
    },
    {
        name: '5 Workouts!',
        description: 'You\'ve logged 5 workouts. Consistency is key!',
        icon: 'Medal'
    },
    {
        name: '10 Workouts!',
        description: 'You\'ve logged 10 workouts. You\'re building a strong habit!',
        icon: 'Trophy'
    },
    {
        name: 'High Flyer',
        description: 'You completed your first high-intensity workout. Way to push your limits!',
        icon: 'Flame'
    },
    {
        name: 'Zen Master',
        description: 'You completed a Yoga or other low-intensity session. Recovery is just as important as the workout!',
        icon: 'Star'
    }
];

type Workout = {
    input: {
        workoutType: string;
        intensity: 'low' | 'medium' | 'high';
    }
}

export function checkAchievements(workouts: Workout[]): Achievement[] {
    const earned: Achievement[] = [];
    const workoutCount = workouts.length;

    if (workoutCount >= 1) {
        earned.push(achievements.find(a => a.name === 'First Workout!')!);
    }
    if (workoutCount >= 5) {
        earned.push(achievements.find(a => a.name === '5 Workouts!')!);
    }
    if (workoutCount >= 10) {
        earned.push(achievements.find(a => a.name === '10 Workouts!')!);
    }

    if(workouts.some(w => w.input.intensity === 'high')){
        earned.push(achievements.find(a => a.name === 'High Flyer')!);
    }

    if(workouts.some(w => w.input.intensity === 'low' || w.input.workoutType.toLowerCase().includes('yoga'))){
        earned.push(achievements.find(a => a.name === 'Zen Master')!);
    }
    
    return earned;
}
