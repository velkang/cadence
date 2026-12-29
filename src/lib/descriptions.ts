import { getExercise } from "./catalog";
import { movementOf } from "./patterns";

export const EXERCISE_DESCRIPTIONS: Record<string, string> = {
  // Push - Horizontal
  "bench-press": "Plant feet firmly, retract shoulder blades, and lower the bar with control to mid-chest before pressing straight up to lockout.",
  "incline-bench-press": "Set the bench to 30–45 degrees. Lower the bar smoothly to your upper chest and press up, targeting upper pectoral fibers.",
  "incline-dumbbell-press": "Maintain slight arch and flared forearms at 45 degrees. Drive dumbbells up and slightly inward over upper chest.",
  "dumbbell-bench-press": "Lower dumbbells alongside your chest until elbows reach 90 degrees, then squeeze pecs as you press back up.",
  "dumbbell-floor-press": "Lie on the floor with knees bent and dumbbells above your chest. Lower until your upper arms touch the floor, pause briefly, then press up.",
  "decline-bench-press": "Secure legs on the decline bench. Lower bar to lower chest line to emphasize the sternal and lower chest fibers.",
  "machine-chest-press": "Adjust seat so handles align with mid-chest. Press outward with controlled lockout without letting shoulders roll forward.",
  "pec-deck": "Keep a slight bend in elbows and sweep arms together in an arc, focusing on squeezing chest at peak contraction.",
  "cable-fly": "Set pulleys at chest height. Step forward into a stable split stance and bring hands together in a hugging motion.",
  "dumbbell-fly": "Lie flat with arms slightly bent. Lower weights in a wide arc until a stretch is felt across pecs, then draw hands together.",
  "incline-cable-fly": "Set pulleys low. Step forward and bring cables upward and inward across chest, focusing on upper chest contraction.",
  "decline-dumbbell-press": "On a decline angle, press dumbbells up directly over lower chest with controlled descent on each rep.",
  "smith-machine-bench-press": "Align bar directly with mid-chest. Unrack with wrist stability and press smoothly along the fixed vertical path.",
  "push-up": "Maintain a rigid plank line from head to heels. Lower chest until hover above floor, then push through palms to full extension.",
  "weighted-push-up": "Place weight plate securely across upper back. Keep core braced and maintain full depth and lockout on each rep.",
  "incline-push-up": "Hands placed on an elevated bench or bar. Great for building pressing volume with reduced bodyweight load.",
  "knee-push-up": "Pivot from knees with hips extended and glutes squeezed. Lower chest fully to the ground and push away firmly.",
  "wide-push-up": "Set hands wider than shoulder width to increase tension on the outer pecs and front deltoids.",
  "diamond-push-up": "Join thumbs and index fingers under chest. Keep elbows tucked close to sides to heavily recruit triceps and inner chest.",
  "decline-push-up": "Elevate feet on bench or box. Places higher mechanical load on upper chest and anterior deltoids.",
  "archer-push-up": "Lower toward one arm while extending the opposite arm straight out to the side. Alternate sides to build unilateral strength.",
  "typewriter-push-up": "Lower into a bottom push-up position, glide smoothly side-to-side across the floor, then push back to center.",
  "explosive-push-up": "Drive forcefully off the floor so hands leave the ground momentarily, absorbing the landing smoothly into the next rep.",
  "hindu-push-up": "Swoop chest down from downward dog into an upward facing extension, then reverse or press back smoothly.",
  "wall-push-up": "Stand arm-length from wall. Control descent and press away; ideal for low-impact pressing and active recovery.",
  "chest-dip": "Lean torso forward 30 degrees and flare elbows slightly as you lower into the dip to load pecs over triceps.",
  "dip": "Keep torso upright to emphasize triceps or slightly leaned for chest. Lower until upper arms are parallel to floor.",
  "assisted-dip": "Use assistance machine or band under knees to practice full range of motion dips with reduced bodyweight.",
  "weighted-dip": "Add belt weight between legs. Lower under control and press explosively back to top lockout.",
  "bench-dip": "Hands on bench behind you with legs extended. Lower hips straight down by bending elbows, then press back up.",
  "chair-dip": "Hands placed on sturdy chair edge. Lower hips straight down with knees bent or extended, keeping back close to chair.",
  "close-grip-bench-press": "Grip bar shoulder-width apart. Keep elbows tucked close to ribcage throughout the press to target triceps.",
  "landmine-press": "Hold barbell sleeve at shoulder. Press upward and forward at an angle while maintaining rigid core alignment.",

  // Push - Vertical & Shoulders
  "overhead-press": "Stand tall with glutes and abs locked. Press barbell vertically directly over crown of head with head moving through.",
  "seated-dumbbell-press": "Sit upright with back support. Press dumbbells overhead until arms are extended without clashing weights at the top.",
  "standing-dumbbell-press": "Stand with core tight. Press dumbbells overhead simultaneously while resisting any arch in the lower back.",
  "arnold-press": "Start with dumbbells facing you at chin level; rotate palms outward as you press overhead in one continuous motion.",
  "push-press": "Dip slightly at knees and use explosive hip drive to assist in launching the barbell overhead to full lockout.",
  "machine-shoulder-press": "Sit upright with handles at ear level. Press smoothly overhead with constant tension on the deltoids.",
  "pike-push-up": "Hips high in an inverted V position. Lower crown of head toward floor between hands, pressing back up along the angle.",
  "feet-elevated-pike-push-up": "Elevate feet on box in a steep pike. Shifts higher bodyweight percentage onto shoulders and triceps.",
  "wall-walk": "Start in push-up and walk feet up the wall backwards into a handstand position, maintaining tight hollow body posture.",
  "wall-handstand-push-up": "Kick up against wall with heels resting lightly. Lower head gently to mat and press back up to lockout.",
  "handstand-push-up": "Freestanding handstand pressing requiring immense shoulder strength, balance, and core stability.",
  "lateral-raise": "Raise dumbbells out to sides until parallel to floor, leading with elbows and keeping wrists relaxed.",
  "cable-lateral-raise": "Pull cable across body and raise laterally to shoulder height for continuous resistance throughout the movement.",
  "machine-lateral-raise": "Rest upper arms on machine pads. Drive elbows outward and upward against resistance to isolate side delts.",
  "front-raise": "Lift dumbbells straight in front of you to eye level with neutral or overhand grip, controlling the descent.",
  "cable-front-raise": "Pull cable upward from low pulley directly in front of shoulder, keeping torso stable without swaying.",
  "plate-front-raise": "Grip weight plate at 9 and 3 o'clock. Raise in front of chest to eye level and pause briefly before lowering.",
  "rear-delt-fly": "Hinge at hips with flat back. Raise dumbbells outward like wings, squeezing back of shoulders at peak.",
  "reverse-pec-deck": "Face machine pad. Pull handles backward in a horizontal plane with slight elbow bend, focusing on rear deltoids.",
  "bent-over-rear-delt-raise": "Hinged forward with torso near parallel to floor. Sweep weights wide to stimulate posterior deltoid heads.",
  "cable-rear-delt-fly": "Cross cables in front without handles. Pull arms outward and backward at shoulder height.",
  "upright-row": "Pull weight upward along torso leading with elbows until hands reach upper chest, keeping elbows above wrists.",
  "face-pull": "Set cable high with rope attachment. Pull toward face while externally rotating shoulders, pulling rope ends apart.",
  "shrug": "Hold bar at hips and elevate shoulder blades straight up toward ears, pausing at top before lowering under control.",
  "dumbbell-shrug": "Hold heavy dumbbells at sides and elevate shoulders straight upward without rolling shoulders.",
  "scapular-push-up": "Hold top push-up plank. Retract and protract shoulder blades without bending elbows to build serratus strength.",
  "prone-y-raise": "Lie facedown with arms in a Y position, thumbs up. Lift arms off floor squeezing lower traps.",
  "prone-t-raise": "Lie facedown with arms in a T position. Squeeze mid-back and rear delts to lift arms off floor.",
  "reverse-snow-angel": "Lie facedown. Sweep arms from hips overhead in a smooth arc keeping hands elevated off floor throughout.",
  "band-pull-apart": "Hold resistance band at chest level with straight arms. Pull band apart until it touches sternum, squeezing scapulae.",
  "banded-face-pull": "Anchor band at eye level. Pull toward nose while rotating hands back, engaging upper back and rotator cuff.",

  // Pull - Horizontal & Vertical
  "barbell-row": "Hinge to 45 degrees with flat spine. Pull barbell to lower ribcage/navel, driving elbows back and squeezing lats.",
  "pendlay-row": "Torso parallel to floor with bar dead on ground each rep. Explosively row bar to sternum and return to floor.",
  "t-bar-row": "Straddle the bar with hinged hips. Pull handle into abdomen while keeping lower back locked and chest proud.",
  "dumbbell-bent-over-row": "Hinge at hips with neutral spine. Pull dumbbells to hips, leading with elbows and avoiding excessive torso rotation.",
  "one-arm-dumbbell-row": "Support one hand on a bench, chair or your front thigh. Row dumbbell straight up to hip pocket with full stretch at the bottom.",
  "chest-supported-row": "Lie prone on incline bench. Pull weights back without momentum to purely isolate lats and mid-back.",
  "seated-row": "Sit tall with slight knee bend. Pull cable handle into abdomen, retracting shoulder blades without leaning back excessively.",
  "machine-row": "Chest against pad. Pull handles back focusing on full scapular retraction and lat contraction.",
  "inverted-row": "Hang underneath bar with heels on floor. Pull chest up to touch the bar while maintaining a rigid body line.",
  "doorway-row": "Grip doorway frame at chest height, lean back, and pull chest forward into the frame using bodyweight.",
  "towel-row": "Wrap towel around sturdy pole or post. Lean back and pull body toward anchor point using back and grip strength.",
  "banded-row": "Loop band around feet or anchor. Pull band handles toward hips, squeezing mid-back at peak contraction.",
  "meadows-row": "Stand perpendicular to landmine barbell. Grip collar with overhand grip and row elbow high to isolate upper lat.",
  "single-arm-cable-row": "Stagger stance facing cable. Row handle to hip while rotating wrist into neutral grip for full lat stretch.",
  "lat-pulldown": "Sit under thigh pads with wide overhand grip. Pull bar down to upper chest, leading with elbows and puffing chest up.",
  "close-grip-lat-pulldown": "Use V-bar handle. Pull down to sternum with elbows tucked close to body for deep lat contraction.",
  "wide-grip-lat-pulldown": "Grip wide. Pull bar down toward collarbone focusing on scapular depression and lat engagement.",
  "straight-arm-pulldown": "Stand with arms extended holding bar or rope. Sweep bar down to thighs in an arc, isolating lats without bending elbows.",
  "pull-up": "Overhand grip outside shoulder width. Pull chest up to the bar until chin clears, controlling the full descent.",
  "chin-up": "Underhand grip shoulder-width apart. Pull up until chin clears bar, heavily recruiting lats and biceps.",
  "neutral-grip-pull-up": "Grip parallel handles. Pull up smoothly with elbows tracking forward, gentle on wrists and shoulders.",
  "assisted-pull-up": "Use counterweight machine or resistance band to perform strict full-range pull-ups with reduced bodyweight.",
  "assisted-chin-up": "Underhand grip with machine/band assistance to develop pulling strength and bicep recruitment.",
  "weighted-pull-up": "Attach weight plate to dip belt. Perform strict pull-ups with full extension and chin over bar.",
  "weighted-chin-up": "Underhand pull-up with added resistance belt for maximum upper-body pulling strength.",
  "commando-pull-up": "Grip bar with hands in line facing along the bar. Pull head to one side of the bar, alternating sides each rep.",
  "l-sit-pull-up": "Hold legs parallel to ground in an L-sit while performing strict pull-ups, combining core compression with pulling.",
  "towel-pull-up": "Drape two towels over bar and grip ends. Challenges grip, forearm, and lat strength simultaneously.",
  "negative-pull-up": "Jump to top chin-over-bar position and take 3–5 seconds to lower yourself down under strict control.",
  "scapular-pull-up": "Hang from bar with straight arms. Pull shoulder blades down and back without bending elbows to engage lower traps.",
  "dead-hang": "Hang passively from pull-up bar with relaxed shoulders to decompress spine and build grip endurance.",
  "active-hang": "Hang with shoulder blades pulled down and core engaged, maintaining active tension in upper back.",
  "banded-lat-pulldown": "Anchor band overhead. Kneel and pull band down to collarbone with deliberate lat squeeze.",

  // Squats & Quads
  "squat": "Feet shoulder-width apart. Sit hips back and down, tracking knees over toes, descending to parallel before driving through midfoot.",
  "front-squat": "Rest bar on front deltoids with elbows high. Squat deep while keeping torso upright and core braced.",
  "goblet-squat": "Hold dumbbell or kettlebell against chest. Squat between knees keeping chest proud and elbows inside knees.",
  "hack-squat": "Position back flat on machine pad. Lower until knees reach 90 degrees and drive through heels to target quads.",
  "leg-press": "Feet hip-width on platform. Lower sled until knees bend to 90 degrees without letting lower back round off pad.",
  "smith-machine-squat": "Position feet slightly in front of bar. Squat down with stable back along the guided track.",
  "belt-squat": "Weight suspended from hip belt. Squat deeply to isolate legs completely without loading the spine.",
  "heel-elevated-goblet-squat": "Elevate heels on small plates, a wedge or a thick book to increase quad recruitment and assist with upright torso.",
  "dumbbell-sumo-squat": "Take wide stance with toes pointed out 45 degrees. Hold dumbbell between legs and squat down loading adductors and glutes.",
  "landmine-squat": "Hold end of landmine bar at chest. Lean slightly into bar and squat deep, pushing through midfoot.",
  "wall-sit": "Press back flat against wall with knees bent at 90 degrees and thighs parallel to floor. Hold steady tension.",
  "jump-squat": "Squat to quarter depth and explode upward into a jump, landing softly on midfoot and transitioning into next rep.",
  "bodyweight-squat": "Feet shoulder-width, arms forward for counterbalance. Squat to parallel and stand tall, squeezing glutes at top.",
  "sissy-squat": "Lean torso back while pushing knees forward and rising onto balls of feet, intensely isolating the quadriceps.",
  "leg-extension": "Sit with pad against lower shins. Extend legs fully, pausing at the top to squeeze quadriceps before slow descent.",

  // Lunges & Unilateral Legs
  "bulgarian-split-squat": "Rear foot elevated on bench. Lower back knee toward floor while keeping front shin relatively vertical.",
  "walking-lunge": "Step forward into a deep lunge with back knee kissing floor, then push off front heel into the next stride.",
  "forward-lunge": "Step out into a lunge, decelerate smoothly, and push forcefully off front foot back to starting stance.",
  "reverse-lunge": "Step backward into a lunge. Easier on the knees and places greater emphasis on glute and hamstring stability.",
  "split-squat": "Static staggered stance. Lower rear knee straight down toward floor and drive up through front leg.",
  "step-up": "Place entire foot on box or bench. Drive through leading heel to stand tall, minimizing push-off from back leg.",
  "step-down": "Stand on box, slowly lower one foot toward floor by hinging and bending working leg, tapping heel lightly.",
  "smith-machine-bulgarian-split-squat": "Rear foot on bench under Smith bar. Perform controlled split squats with fixed vertical balance.",
  "smith-machine-reverse-lunge": "Step backward into lunge under Smith machine, keeping constant tension on front quad and glute.",
  "smith-machine-split-squat": "Stationary lunge stance under Smith bar for targeted unilateral leg hypertrophy.",
  "front-foot-elevated-split-squat": "Elevate front foot on plate to increase hip flexion range of motion and glute stretch.",
  "deficit-reverse-lunge": "Stand on small platform and step back off it into a deep reverse lunge to maximize range of motion.",
  "lateral-lunge": "Step wide to one side, sitting hips back over bent knee while keeping trailing leg straight.",
  "dumbbell-lateral-lunge": "Hold dumbbells at chest or sides. Step wide into side lunge, keeping chest up and trailing leg long.",
  "curtsy-lunge": "Step back and across behind front leg, lowering hips to target outer glutes and hip stabilizers.",
  "dumbbell-curtsy-lunge": "Hold weights at sides while stepping diagonally back to challenge gluteus medius and balance.",
  "pistol-squat": "Single-leg squat with opposite leg extended forward. Demands extreme quad strength, ankle mobility, and balance.",
  "assisted-pistol-squat": "Hold onto strap, post, or box edge to offset bodyweight while mastering the single-leg squat pattern.",
  "shrimp-squat": "Hold back ankle behind you with hand and lower working knee to floor, driving back up with front leg.",
  "skater-squat": "Single-leg squat lowering back knee toward floor behind you without letting back foot touch ground.",
  "single-leg-box-squat": "Sit back onto box on one leg, pause briefly without rocking, and drive through heel to stand.",
  "cossack-squat": "Wide stance. Shift weight to one side squatting deep while rotating opposite toe up to ceiling.",

  // Hinges & Hamstrings
  "deadlift": "Bar over midfoot, hips back, chest proud. Drive through floor extending hips and knees together until standing tall.",
  "sumo-deadlift": "Wide stance with toes out. Hips closer to bar and torso upright, driving through heels and spreading the floor.",
  "trap-bar-deadlift": "Stand inside hex bar. Grip neutral handles and stand up, distributing load evenly across quads, glutes, and back.",
  "romanian-deadlift": "Slight knee bend. Hinge at hips pushing butt back while sliding bar down shins until hamstrings stretch, then snap hips forward.",
  "dumbbell-romanian-deadlift": "Hold dumbbells in front of thighs. Push hips back with flat spine until deep hamstring stretch, then squeeze glutes to stand.",
  "kettlebell-romanian-deadlift": "Hold kettlebell with both hands. Hinge back keeping bell close to legs and back flat.",
  "single-leg-romanian-deadlift": "Hold dumbbells in front of your thighs and stand on one leg. Hinge forward with a flat back as the other leg reaches behind you, then stand tall.",
  "smith-machine-romanian-deadlift": "Perform RDL along the fixed vertical bar path to heavily isolate hamstring stretch and glute return.",
  "landmine-romanian-deadlift": "Stand facing landmine bar. Hinge hips back with bar tracking between legs for comfortable single-arm/double-arm RDL.",
  "good-morning": "Barbell on upper back. Hinge at hips with soft knees until torso is near parallel to floor, loading hamstrings and erectors.",
  "rack-pull": "Deadlift from knee or mid-shin height off pins to overload upper back, traps, and hip lockout.",
  "kettlebell-swing": "Hike kettlebell between legs, snap hips forward aggressively, and let bell float to chest height using hip power.",
  "back-extension": "On 45-degree hyperextension bench, hinge at waist keeping spine neutral, then extend back to body line.",
  "glute-focused-back-extension": "Round upper back slightly and turn toes out to shift load from lower back onto glutes and hamstrings.",
  "reverse-hyperextension": "Lie prone on bench with legs hanging off. Lift legs upward using glutes and hamstrings while protecting lower back.",
  "superman": "Lie facedown. Simultaneously lift chest, arms, and legs off floor, holding briefly to strengthen posterior chain.",
  "superman-hold": "Static isometric hold with chest and thighs elevated off floor, breathing steadily throughout.",
  "leg-curl": "Lie prone with pad behind ankles. Curl heels toward glutes, pausing at top before lowering under control.",
  "seated-leg-curl": "Sit with thighs locked under pad. Curl heels down and under seat, maximizing hamstring contraction in seated hip position.",
  "lying-leg-curl": "Lie facedown on machine. Pull heels to butt keeping hips pressed down into the bench.",
  "nordic-hamstring-curl": "Anchor ankles and lower torso forward slowly resisting gravity with pure eccentric hamstring strength.",
  "lying-hamstring-walkout": "In a glute bridge, take small steps with heels away from body until legs are almost straight, then walk back.",
  "towel-hamstring-curl": "Heels on towel over smooth floor. In bridge position, slide heels away and curl them back toward glutes.",
  "stability-ball-hamstring-curl": "Heels on ball in bridge. Curl ball in toward hips while keeping hips elevated throughout.",

  // Glutes & Hip Thrusts
  "hip-thrust": "Upper back against bench, bar across hips with pad. Drive through heels to full hip extension, forming a 90-degree knee angle.",
  "barbell-glute-bridge": "Lie on floor with bar over hips. Drive hips straight up to ceiling, pausing and squeezing glutes at top.",
  "dumbbell-hip-thrust": "Dumbbell resting on hips. Thrust hips upward against bench, tucking chin and squeezing glutes at peak.",
  "dumbbell-glute-bridge": "Lie flat on floor with dumbbell on pelvis. Bridge hips up and hold for a two-count at the top.",
  "single-leg-glute-bridge": "Lie on back with one leg extended in air. Drive through grounded heel to lift hips into full extension.",
  "smith-machine-hip-thrust": "Bench aligned under Smith bar. Perform controlled hip thrusts with stable bar balance.",
  "glute-bridge": "Lie on back with knees bent and feet flat. Drive hips upward until thighs and torso align, squeezing glutes firmly.",
  "glute-bridge-march": "Hold top glute bridge position and alternate lifting one knee toward chest without letting hips drop.",
  "frog-pump": "Soles of feet pressed together with knees flared wide. Bridge hips up rapidly to isolate glutes with high reps.",
  "cable-kickback": "Ankle strap attached to low cable. Kick leg straight back and slightly out, squeezing glute at peak extension.",
  "machine-glute-kickback": "Push machine pad backward with heel to isolate gluteus maximus through a full range.",
  "cable-pull-through": "Face away from low cable with rope between legs. Hinge back and snap hips forward to lockout like a swing.",
  "cable-standing-hip-abduction": "Ankle strapped to low cable. Lift leg out to the side against resistance to target gluteus medius.",
  "cable-standing-hip-adduction": "Pull cable from side across the front of body to isolate the inner thigh adductor muscles.",
  "hip-abduction-machine": "Sit with pads outside knees. Push thighs outward against resistance and pause before returning.",
  "hip-adduction-machine": "Sit with pads inside knees. Squeeze thighs together against resistance to train inner adductor group.",
  "donkey-kick": "On hands and knees, kick one heel straight up toward ceiling keeping knee bent at 90 degrees.",
  "fire-hydrant": "On all fours, lift one bent knee out to the side like a dog at a hydrant, targeting hip abductors.",
  "clamshell": "Lie on side with knees bent at 90 degrees. Open top knee while keeping feet together to activate glute medius.",
  "hip-airplane": "Hold single-leg RDL stance and rotate hips open toward the ceiling, then rotate back down to build hip control.",
  "side-lying-hip-abduction": "Lie on side with straight legs. Lift top leg upward toward ceiling without rotating hips backward.",
  "side-lying-leg-raise": "Lie on side and raise upper leg smoothly with toe pointed slightly downward to isolate upper glute.",
  "banded-glute-bridge": "Mini-band above knees. Bridge hips up while pushing knees outward against band tension.",
  "banded-hip-thrust": "Band looped around thighs. Thrust hips up while keeping constant lateral tension against the band.",
  "banded-frog-pump": "Mini-band around knees with soles touching. Pump hips upward with continuous glute tension.",
  "banded-clamshell": "Place band above knees. Open top knee against resistance while keeping heels glued together.",
  "banded-lateral-walk": "Band around ankles or knees. Lower into quarter squat and step side to side keeping tension on band.",
  "banded-monster-walk": "Band around ankles. Take diagonal steps forward and backward maintaining wide stance and hip tension.",
  "banded-donkey-kick": "Band around feet/knees. Kick heel up against band resistance, squeezing glute at the top.",
  "banded-fire-hydrant": "Band around thighs. Lift knee outward against band tension to ignite hip stabilizers.",
  "banded-kickback": "Band around ankles. Kick leg straight back against band tension while keeping torso still.",
  "banded-standing-hip-abduction": "Stand tall with band around ankles. Sweep working leg out to the side without leaning torso.",
  "banded-seated-hip-abduction": "Sit on bench with band around knees. Push knees outward against band, holding each rep briefly.",

  // Arms - Biceps & Triceps
  "bicep-curl": "Stand with dumbbells at sides. Curl weights toward shoulders while keeping elbows pinned to ribs and supinate wrists.",
  "hammer-curl": "Hold dumbbells with palms facing each other. Curl up maintaining neutral grip to target brachialis and forearms.",
  "incline-dumbbell-curl": "Lie back on 45-degree bench. Let arms hang back for deep stretch, then curl up with strict elbow position.",
  "preacher-curl": "Rest arms on preacher bench pad. Curl bar upward without lifting elbows off pad for strict bicep isolation.",
  "cable-curl": "Grip bar from low pulley. Curl upward with continuous cable tension through the entire arc.",
  "concentration-curl": "Sit and brace elbow against inner thigh. Curl dumbbell to chin with zero body momentum.",
  "ez-bar-curl": "Grip EZ-curl bar on angled knurling. Curl upward to reduce wrist strain while loading biceps heavily.",
  "spider-curl": "Lie chest-down on incline bench. Let arms hang vertically and curl up, isolating the short head of the bicep.",
  "rope-hammer-curl": "Attach rope to low cable. Curl up with neutral grip and spread rope ends apart at top contraction.",
  "drag-curl": "Pull elbows backward while dragging bar up against the front of your torso to shift tension to outer bicep head.",
  "reverse-curl": "Overhand grip on bar. Curl upward to build the brachioradialis and upper forearm extensors.",
  "wrist-curl": "Forearms resting on bench or thighs with palms up. Curl wrists upward against resistance to train wrist flexors.",
  "wrist-extension": "Rest forearms on a bench or your thighs with palms down. Extend wrists upward to strengthen forearm extensor muscles.",
  "tricep-pushdown": "Stand at cable station with bar or rope. Keep elbows pinned to sides and push hands down to full lockout.",
  "rope-tricep-pushdown": "Push rope attachment down and flare ends apart at bottom for intense tricep lateral head contraction.",
  "overhead-tricep-extension": "Hold weight or cable overhead. Lower behind head by bending elbows, then extend arms upward to lockout.",
  "dumbbell-overhead-tricep-extension": "Cup dumbbell with both hands overhead. Lower deep behind neck and press straight up.",
  "single-arm-dumbbell-tricep-extension": "Lower single dumbbell behind opposite shoulder and extend up, focusing on long head of triceps.",
  "skull-crusher": "Lie on bench holding bar overhead. Bend elbows to lower bar toward forehead, then extend arms back to vertical.",
  "dumbbell-skull-crusher": "Lie flat with dumbbells. Lower weights beside ears with elbows pointed at ceiling, then extend to lockout.",
  "single-dumbbell-skullcrusher": "Hold one dumbbell across palms and lower to forehead, keeping elbows from flaring out.",
  "tricep-kickback": "Hinge forward with elbow tucked high. Extend forearm straight back until arm is locked, squeezing triceps.",

  // Core & Abs
  "plank": "Hold a rigid forearm plank with glutes squeezed, abs braced, and body in a straight line from ears to heels.",
  "side-plank": "Balance on one forearm and side of foot. Keep hips lifted high and body aligned in a straight lateral plane.",
  "hanging-leg-raise": "Hang from pull-up bar. Raise straight legs up to 90 degrees or bar level without swinging, using lower abs.",
  "hanging-knee-raise": "Hang from bar and pull knees up toward chest, curling pelvis upward to engage abdominal wall.",
  "captains-chair-knee-raise": "Forearms braced on tower pads. Lift knees up to chest with controlled descent on each rep.",
  "ab-wheel": "Kneel with wheel under shoulders. Roll forward extending body as far as possible, then pull back using core.",
  "crunch": "Lie on back with knees bent. Curl ribcage toward pelvis, lifting shoulder blades off floor while keeping lower back down.",
  "reverse-crunch": "Lie flat with arms at sides. Pull knees toward chest and lift hips off floor with a controlled pelvis tuck.",
  "decline-sit-up": "Hook feet on decline bench. Sit up curling torso upward, then lower back with strict control.",
  "weighted-crunch": "Hold plate on chest or overhead while performing crunches to progressively overload abdominal muscles.",
  "russian-twist": "Sit with torso leaned back 45 degrees. Rotate shoulders side to side, tapping ground on each side.",
  "weighted-russian-twist": "Hold a dumbbell, weight plate or medicine ball while rotating torso side to side with feet elevated.",
  "bicycle-crunch": "Alternate driving elbow to opposite knee in a pedaling motion while keeping shoulder blades off the floor.",
  "mountain-climber": "From high plank, drive knees alternately toward chest in a rapid, controlled piston-like tempo.",
  "dead-bug": "Lie on back with arms up and knees at 90 degrees. Lower opposite arm and leg toward floor while keeping spine glued down.",
  "bird-dog": "On hands and knees, extend opposite arm and leg straight out without tilting hips, then return to center.",
  "pallof-press": "Stand perpendicular to cable/band. Hold handle at chest and press straight out, resisting any torso rotation.",
  "half-kneeling-pallof-press": "Perform Pallof press in half-kneeling stance to challenge core anti-rotation and hip stability.",
  "cable-pallof-hold": "Press cable out from chest and hold statically for time against rotational torque.",
  "cable-woodchop": "Rotate cable diagonally across torso from high to low (or low to high) using core and hip pivot.",
  "banded-woodchop": "Perform diagonal rotational chop against resistance band tension to train obliques.",
  "banded-pallof-press": "Anchor band at chest height and press straight out, bracing core against the lateral pull.",
  "banded-dead-bug": "Anchor band behind head. Hold band tension while performing opposite arm/leg dead bug extensions.",
  "dumbbell-side-bend": "Hold dumbbell in one hand and bend laterally at waist, using opposite oblique to pull torso back upright.",
  "hollow-body-hold": "Lie on back. Press lower back firmly into floor, lifting shoulders and straight legs a few inches off ground.",
  "hollow-rock": "Hold hollow body position and rock gently from shoulder blades to lower back without breaking shape.",
  "v-up": "Lie flat and simultaneously fold torso and straight legs up to touch toes at the top in a V shape.",
  "flutter-kick": "Lie flat with lower back pressed down. Alternate small up-and-down kicks with straight legs just above floor.",
  "lying-leg-raise": "Lie flat on back and raise straight legs to 90 degrees, lowering slowly without arching lower back.",
  "toe-touch": "Lie on back with legs pointing straight up. Reach hands toward toes by flexing upper abs.",
  "heel-tap": "Lie with knees bent. Crunch slightly and reach alternately left and right to touch heels, engaging obliques.",
  "push-up-shoulder-tap": "Hold top push-up plank. Tap opposite shoulder with hand while keeping hips completely square to floor.",
  "plank-shoulder-tap": "From high plank, tap opposite shoulder alternately while eliminating any hip sway.",
  "plank-jack": "Hold forearm plank and jump feet out and in like a jumping jack while keeping hips level.",
  "bear-plank": "On hands and toes with knees bent 90 degrees hovering 2 inches off floor. Maintain flat back and braced core.",
  "bear-crawl": "Crawl forward on hands and toes with knees hovering low to the ground in a steady, synchronized gait.",
  "inchworm": "From standing, hinge and walk hands out to a high plank, then walk feet forward to hands.",
  "l-sit-hold": "Support body on dip bars or floor with legs extended straight in front at 90 degrees, holding body aloft.",
  "seated-knee-tuck": "Balance on sit bones with hands behind hips. Extend legs out and pull knees in toward chest.",
  "side-plank-hip-dip": "In a side plank, lower hip toward floor and drive back up above neutral to strengthen obliques.",
  "copenhagen-plank": "Top foot rested on bench in side plank with bottom leg hanging free, heavily loading inner groin and core.",
  "dragon-flag": "Lie on bench gripping edge behind head. Lift entire body as a rigid pillar up to vertical and lower under control.",

  // Calves & Carries
  "standing-calf-raise": "Balls of feet on ledge. Drop heels for full stretch, then drive up onto big toes to maximum peak contraction.",
  "seated-calf-raise": "Sit with knees bent at 90 degrees under pad. Elevate heels to isolate the deeper soleus muscle.",
  "donkey-calf-raise": "Hinged forward at hips with partner or machine on lower back. Perform calf raises with full stretch.",
  "leg-press-calf-raise": "Balls of feet on bottom edge of leg press plate. Push sled with toes, keeping knees soft.",
  "calf-raise": "Stand on floor or step. Rise onto balls of feet, hold peak squeeze for one second, and lower slowly.",
  "single-leg-calf-raise": "Perform calf raise on one leg, on a step edge or flat floor, to balance unilateral calf strength and ankle stability.",
  "farmer-carry": "Hold heavy weights at sides with proud chest and tight core. Walk with short, deliberate, stable steps.",

  // Conditioning & Bodyweight
  "burpee": "Drop to floor, touch chest down, jump feet in, and explode upward with hands overhead in one fluid cycle.",
  "half-burpee": "Drop hands to floor, jump feet out to plank, jump feet back to hands, and stand tall without the push-up.",
  "squat-thrust": "From standing, drop into plank, jump feet back in, and stand up smoothly.",
  "jumping-jack": "Jump feet out while sweeping arms overhead, landing softly on balls of feet and returning to center.",
  "high-knees": "Run in place driving knees up to hip height with quick, rhythmic arm pumping.",
  "jump-rope": "Stay light on balls of feet, rotating rope with wrists while jumping just high enough to clear the cable.",
  "skater-hop": "Bound laterally from one foot to the other, absorbing landing on bent knee and sweeping trailing leg behind.",
  "lateral-shuffle": "Stay low in athletic stance and shuffle rapidly side to side without crossing feet.",
  "fast-feet": "Chop feet rapidly in place on balls of feet in an athletic stance, keeping chest up.",
  "sprawl": "Drop hips to floor quickly like defending a tackle, then snap back up to an athletic stance.",
  "seal-jack": "Jumping jack variation opening and closing arms horizontally across chest in sync with foot strides.",
  "crab-walk": "Support body on hands and feet facing ceiling with hips elevated. Walk forward and backward.",
  "battle-ropes": "Grip rope ends in athletic half-squat. Create alternating waves with arms while maintaining stable base.",
  "running": "Maintain upright posture, midfoot strike, relaxed shoulders, and steady rhythmic breathing.",
  "walking": "Brisk walking with active arm swing and upright posture for low-impact conditioning and recovery.",
  "cycling": "Maintain smooth pedal cadence and neutral spine on stationary or outdoor bike.",
  "rowing": "Drive through legs first, lean back slightly, and pull handle to sternum, reversing sequence on return.",
  "stair-climber": "Step with full foot on each step, avoiding leaning heavily on handrails for maximum glute/quad work.",
  "elliptical": "Push and pull handles smoothly while pedaling with steady cadence and low joint impact.",
  "assault-bike": "Push and pull handles aggressively while driving pedals to generate maximum aerobic power.",
  "skierg": "Hinge hips back and pull ski handles down in an explosive arc, rising back onto toes on the return.",
  "hiking": "Steady uphill walking engaging glutes and calves with natural stride pacing.",
  "treadmill-incline-walk": "Walk at a steep incline without holding rails to load posterior chain and burn energy with zero joint pounding.",
  "swimming": "Glide through water with rhythmic stroke mechanics, engaged core, and relaxed bilateral breathing.",

  // Stretches (Recovery Stops)
  "cat-cow-stretch": "On hands and knees. Inhale and arch spine dropping belly (Cow), exhale and round spine tucking chin (Cat).",
  "arm-circles": "Extend arms out to sides and rotate in smooth controlled circles, gradually widening the diameter.",
  "worlds-greatest-stretch": "Deep lunge with elbow inside front ankle, then rotate torso and reach top arm to ceiling.",
  "leg-swings-stretch": "Hold wall and swing leg forward and backward (and side-to-side) in a relaxed pendulum arc.",
  "torso-twist-stretch": "Stand with feet wide and rotate torso smoothly side to side, letting arms swing freely.",
  "doorway-chest-stretch": "Forearms against doorway frame at 90 degrees. Step forward gently until chest and front shoulders open up.",
  "childs-pose": "Kneel with big toes touching, sit hips back onto heels, and fold forward extending arms long on the floor.",
  "kneeling-hip-flexor-stretch": "Kneel on one knee, tuck pelvis under, and shift weight slightly forward to stretch front hip.",
  "hamstring-stretch": "Extend one leg forward with heel on ground. Hinge at hips with flat back until hamstring gently stretches.",
  "standing-quad-stretch": "Stand tall, grasp ankle behind you, and pull heel toward glute while keeping knees together.",
  "seated-forward-fold-stretch": "Sit with legs straight in front. Hinge forward from hips reaching toward feet with relaxed neck.",
  "cross-body-shoulder-stretch": "Pull one straight arm across chest with opposite forearm, stretching the rear shoulder and upper back.",
  "wall-calf-stretch": "Place ball of foot high against wall with heel down. Lean forward gently to stretch gastrocnemius.",
  "butterfly-stretch": "Sit with soles of feet together. Hold ankles and gently press knees toward floor to open inner groin.",
};

export function exerciseDescription(slug: string): string {
  const exact = EXERCISE_DESCRIPTIONS[slug];
  if (exact) return exact;

  const ex = getExercise(slug);
  if (!ex) return "Follow the illustrated movement sequence with controlled tempo and strict form.";

  if (ex.isStretch) {
    return `Hold gentle stretch tension on your ${ex.primaryMuscle.toLowerCase()} without bouncing, breathing slowly throughout.`;
  }

  const mv = movementOf(slug);
  const pattern = mv?.pattern;
  const equip = ex.equipment.toLowerCase();
  const muscle = ex.primaryMuscle.toLowerCase();

  switch (pattern) {
    case "squat":
      return `Lower hips back and down with knees tracking toes. Drive through midfoot to stand, keeping chest proud.`;
    case "lunge":
      return `Step into a balanced staggered stance, lower rear knee toward floor, and push through front heel.`;
    case "hinge":
      return `Hinge back at the hips with a flat spine to load your ${muscle}, then snap hips forward to standing.`;
    case "thrust":
      return `Drive through heels to extend hips toward the ceiling, pausing at the top to squeeze glutes.`;
    case "push-h":
      return `Press ${equip === "bodyweight" ? "away from the floor" : "the resistance outward"} with elbows tracking at 45 degrees, controlling the descent.`;
    case "push-v":
      return `Press overhead to full arm lockout while bracing core and glutes to keep spine neutral.`;
    case "pull-h":
      return `Row toward your ribcage, pulling with elbows and squeezing your ${muscle} and mid-back at the top.`;
    case "pull-v":
      return `Pull down or lift chest toward bar, leading with elbows and depressing shoulder blades.`;
    case "core":
      return `Keep core braced and spine stable throughout the movement, avoiding any lower back sagging.`;
    case "arms":
      return `Isolate your ${muscle} with strict elbow position and continuous tension across the full range.`;
    case "raise":
      return `Raise weight under control to shoulder height, pausing briefly at peak contraction before smooth lowering.`;
    case "calf":
      return `Rise onto balls of feet for maximum contraction, pausing at the top before lowering into a full stretch.`;
    case "carry":
      return `Maintain tall posture, tight grip, and braced core while walking with steady, balanced steps.`;
    case "conditioning":
      return `Maintain a rhythmic, energetic pace with consistent breathing and athletic body control.`;
    default:
      return `Perform each repetition with smooth cadence, proper ${muscle} focus, and controlled movement.`;
  }
}
