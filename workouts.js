// Original, general-purpose starter program. Images are decorative, not technique instructions.
export const WORKOUTS = [
  {id:'push',title:'Push',day:'Monday',focus:'Chest · shoulders · triceps',exercises:[
    {name:'Dumbbell bench press',sets:3,reps:'8–12',rest:'2 min',cue:'Feet stable; lower with control; choose a comfortable range.'},
    {name:'Machine shoulder press',sets:2,reps:'8–12',rest:'2 min',cue:'Adjust the seat so the handles start comfortably; avoid arching.'},
    {name:'Incline push-up',sets:2,reps:'8–15',rest:'90 sec',cue:'Use a sturdy elevated surface and keep your trunk steady.'},
    {name:'Dumbbell lateral raise',sets:2,reps:'12–15',rest:'60–90 sec',cue:'Keep the movement slow and avoid swinging.'},
    {name:'Cable triceps pressdown',sets:2,reps:'10–15',rest:'60–90 sec',cue:'Keep upper arms still and extend without forcing the joint.'}
  ]},
  {id:'pull',title:'Pull',day:'Wednesday',focus:'Back · rear shoulders · biceps',exercises:[
    {name:'Lat pulldown',sets:3,reps:'8–12',rest:'2 min',cue:'Pull toward upper chest without leaning far back.'},
    {name:'Seated cable row',sets:3,reps:'8–12',rest:'2 min',cue:'Keep a neutral trunk; draw elbows back without jerking.'},
    {name:'Chest-supported dumbbell row',sets:2,reps:'10–12',rest:'90 sec',cue:'Keep chest supported and control the descent.'},
    {name:'Reverse pec deck',sets:2,reps:'12–15',rest:'60–90 sec',cue:'Use light weight and a comfortable shoulder range.'},
    {name:'Hammer curl',sets:2,reps:'10–15',rest:'60–90 sec',cue:'Keep wrists neutral and avoid swinging.'}
  ]},
  {id:'legs',title:'Legs',day:'Friday',focus:'Quadriceps · hamstrings · glutes · calves',exercises:[
    {name:'Goblet squat',sets:3,reps:'8–12',rest:'2 min',cue:'Keep feet planted; squat only through a comfortable range.'},
    {name:'Dumbbell Romanian deadlift',sets:2,reps:'8–12',rest:'2 min',cue:'Hinge at the hips with a neutral back; stop before form changes.'},
    {name:'Leg press',sets:2,reps:'10–12',rest:'2 min',cue:'Keep back supported; avoid locking knees or deep rounding.'},
    {name:'Seated leg curl',sets:2,reps:'10–15',rest:'90 sec',cue:'Set the pad correctly; control both directions.'},
    {name:'Standing calf raise',sets:2,reps:'12–15',rest:'60–90 sec',cue:'Hold support if needed; pause briefly at the top.'}
  ]}
];
export const ALL_EXERCISES=WORKOUTS.flatMap(w=>w.exercises.map(e=>e.name));
