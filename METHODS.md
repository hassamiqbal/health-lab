# Methods & limitations

## Measurements and estimates

**BMI (kg/m²)** = current body weight (kg) / height (m)². Standard adult cut points are 18.5, 25 and 30. BMI is a screening indicator rather than a body fat or skeletal muscle measurement. It cannot diagnose a person's health; body composition, ethnicity, age and other factors affect interpretation. This calculator uses ages 20–78 to align with the adult BMI convention and the underlying resting-energy equation's study population.

**Resting energy expenditure (REE):** Mifflin–St Jeor equation:

- 10 × weight (kg) + 6.25 × height (cm) − 5 × age (years) + 5 (male equation coefficient)
- 10 × weight (kg) + 6.25 × height (cm) − 5 × age (years) − 161 (female equation coefficient)

The equation's binary coefficients reflect the original populations; users can consult a professional if uncertain which to use.

**Approximate TDEE:** REE × an illustrative usual-activity factor (1.20, 1.375, 1.55 or 1.725). The factors are broad heuristics, not individually measured energy expenditure. Usual activity includes ordinary exercise. Logged activity should not be added to TDEE or used as a food-compensation target.

**Intake starting estimates:** eligibility check required. For maintenance/strength, a small range near estimated TDEE is shown when within the app's scope. A gradual-fat-loss estimate is only available for a current BMI of 25 to below 40, a first goal within 10% of baseline weight, goal BMI of at least 20 and a genuinely lower target. The adjustment is capped at the smaller of 300 kcal/day or 10% of estimated TDEE, with additional minimums of estimated REE and 1,800 kcal/day. Thresholds are conservative software safeguards, **not** universal medical calorie needs or clinical recommendations. If they cannot be satisfied, no automated intake goal is shown. Other profiles may benefit from professional guidance instead. The app intentionally avoids a prescribed weekly loss rate or deadline, and does not assume energy expenditure remains constant.

**Body composition:** if a user supplies an independently measured body-fat percentage, fat mass = weight × body-fat percentage / 100; fat-free mass = weight − fat mass. Fat-free mass includes organs, water and bone, rather than only muscle. Measurement error can be substantial; the app does not infer body fat from BMI or forecast muscle growth.

**Activity:** illustrative MET scenario: gross kcal ≈ MET × 3.5 × kg / 200 × minutes; approximate above-rest expenditure uses MET − 1. The selected easy/moderate/vigorous numbers (2.5/4/6) are approximate scenarios, not validated values for particular gym exercises. Individual efficiency and intensity vary.

**Progress:** last seven recorded check-ins are averaged, irrespective of the dates between them. The plot uses actual date spacing. Regular measurements are optional; daily fluctuation is expected. No target-date countdown or reward is based on weight loss. Workout logs and measurements are separate.

## Training

The original three-day beginner PPL template is an example, not an individualized exercise prescription. Use comfortable range of motion, controlled technique, lighter warm-up sets and progressive loading as tolerated. Extra recovery days are appropriate. The schedule prioritizes recovery; moderate cardio and general movement support health, but there is no mandatory exercise-calorie target. Stop training if symptoms are concerning and seek appropriate professional help. The generated photographs are decorative, not validated exercise technique instruction.

## Sources and further reading

- CDC, Adult BMI Calculator: https://www.cdc.gov/bmi/adult-calculator/
- Mifflin MD et al. (1990), *A new predictive equation for resting energy expenditure in healthy individuals*. Am J Clin Nutr 51:241–247. https://pubmed.ncbi.nlm.nih.gov/2305711/
- NIDDK, Choosing a Safe & Successful Weight-loss Program: https://www.niddk.nih.gov/health-information/weight-management/choosing-a-safe-successful-weight-loss-program/
- NIDDK, About the Body Weight Planner: https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner
- CDC, Steps for Losing Weight: https://www.cdc.gov/healthy-weight-growth/losing-weight/
- CDC, Adult Activity: https://www.cdc.gov/physical-activity-basics/guidelines/adults.html
- Compendium of Physical Activities: https://pacompendium.com/

## Privacy and testing

The site uses one browser localStorage key, with no analytics, third-party fonts, or external API calls. GitHub Pages or another host may retain standard access logs. Local storage is not encryption; people with access to a device/browser profile can access stored values. CSV files are plaintext. The site can be used without saving profile data by using only sample mode. Local storage may disappear in private browsing or when browser data is cleared. Clear local data is available at the bottom of the app.

Numerical and boundary-condition unit tests are included. This tool has not been evaluated as a regulated medical device or clinically validated.
