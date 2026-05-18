function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function round(value) {
  return Math.round(value);
}

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function calculateAge(birthDate) {
  if (!birthDate) return null;
  const date = new Date(birthDate);
  if (Number.isNaN(date.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  const monthDiff = today.getMonth() - date.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
    age -= 1;
  }

  return age >= 0 ? age : null;
}

function bmiScore(bmi) {
  if (!Number.isFinite(bmi)) return 60;
  if (bmi < 18.5) return 60;
  if (bmi < 25) return 100;
  if (bmi < 30) return 75;
  if (bmi < 35) return 50;
  if (bmi < 40) return 30;
  return 10;
}

function ageScore(age) {
  if (!Number.isFinite(age)) return 75;
  if (age < 30) return 100;
  if (age < 40) return 90;
  if (age < 50) return 75;
  if (age < 60) return 60;
  if (age < 70) return 45;
  return 30;
}

function genderBonus(gender) {
  const normalized = normalizeText(gender);
  if (normalized === "femelle" || normalized === "female") return 5;
  return 0;
}

function calculateBiologicalScore(form) {
  const weight = Number(form.weightKg);
  const heightCm = Number(form.heightCm);
  const age = calculateAge(form.birthDate);
  const bmi = Number.isFinite(weight) && Number.isFinite(heightCm) && heightCm > 0 ? weight / (heightCm / 100) ** 2 : NaN;

  const score = (0.6 * bmiScore(bmi)) + (0.4 * ageScore(age)) + genderBonus(form.sexAssignedAtBirth);

  return clamp(round(score), 0, 100);
}

function detectConditionSeverity(text) {
  const normalized = normalizeText(text);
  if (!normalized || normalized === "aucune" || normalized === "none" || normalized === "non") return "none";

  const severeKeywords = ["cancer", "insuffisance", "dialyse", "cirrhose", "sévère", "severe", "systemic", "systémique", "avc"];
  const chronicKeywords = ["diab", "hypertension", "asthme", "chron", "thyro", "cardio", "arthrit", "auto-immun"];

  if (severeKeywords.some((keyword) => normalized.includes(keyword))) return "severe";

  const separatorsCount = (normalized.match(/,|;|\bet\b|\band\b/g) || []).length;
  const likelyMultiple = separatorsCount >= 1;
  if (likelyMultiple) return "multiple";

  if (chronicKeywords.some((keyword) => normalized.includes(keyword))) return "chronic";

  return "mild";
}

function conditionsScore(text) {
  const severity = detectConditionSeverity(text);
  if (severity === "none") return 100;
  if (severity === "mild") return 80;
  if (severity === "chronic") return 60;
  if (severity === "multiple") return 40;
  return 20;
}

function surgeriesScore(form) {
  if (normalizeText(form.hadSurgery) !== "oui") return 100;

  const year = Number(form.surgeryYear);
  if (!Number.isFinite(year)) return 80;

  const currentYear = new Date().getFullYear();
  if (currentYear - year < 5) return 70;
  return 80;
}

function hospitalizationScore(form) {
  if (normalizeText(form.hospitalizedInLastFiveYears) !== "oui") return 100;

  const durationText = normalizeText(form.hospitalizationDuration);
  if (!durationText) return 80;

  const numberMatch = durationText.match(/\d+/);
  const quantity = numberMatch ? Number(numberMatch[0]) : null;
  const inWeeks = durationText.includes("semaine") || durationText.includes("week");
  const inMonths = durationText.includes("mois") || durationText.includes("month");

  let days = quantity;
  if (Number.isFinite(quantity) && inWeeks) days = quantity * 7;
  if (Number.isFinite(quantity) && inMonths) days = quantity * 30;

  if (Number.isFinite(days)) {
    return days >= 3 ? 60 : 80;
  }

  return 80;
}

function medicationsScore(form) {
  const hasPrescription = normalizeText(form.takesPrescriptionMedication) === "oui";
  const hasOtc = normalizeText(form.takesNonPrescriptionMedication) === "oui";

  if (!hasPrescription && !hasOtc) return 100;
  if (!hasPrescription && hasOtc) return 90;
  if (hasPrescription) return 75;
  return 100;
}

function implantsScore(form) {
  return normalizeText(form.hasImplant) === "oui" ? 70 : 100;
}

function calculateMedicalScore(form) {
  const score =
    (0.3 * conditionsScore(form.currentConditions)) +
    (0.15 * surgeriesScore(form)) +
    (0.2 * hospitalizationScore(form)) +
    (0.25 * medicationsScore(form)) +
    (0.1 * implantsScore(form));

  return clamp(round(score), 0, 100);
}

const majorFamilyConditions = new Set([
  "Cardiovasculaire",
  "Neurologique",
  "Psychiatrique",
  "Endocrinien",
  "Cancer / chimiothérapie / radiothérapie",
]);

function hasEarlyOnset(details) {
  const normalized = normalizeText(details);
  if (!normalized) return false;

  const under55Patterns = [
    /\b([0-4]?\d)\s*ans\b/g,
    /\bage\s*[:=]?\s*([0-4]?\d)\b/g,
  ];

  for (const pattern of under55Patterns) {
    const matches = [...normalized.matchAll(pattern)];
    if (matches.some((match) => Number(match[1]) < 55)) return true;
  }

  return normalized.includes("précoce") || normalized.includes("early onset") || normalized.includes("avant 55");
}

function calculateFamilyScore(form) {
  const categories = Array.isArray(form.familyHistoryCategories) ? form.familyHistoryCategories : [];
  const majorCount = categories.filter((item) => majorFamilyConditions.has(item)).length;
  const minorCount = categories.length - majorCount;
  const details = String(form.familyHistoryDetails || "").trim();

  let base = 100;
  if (categories.length === 0) {
    base = 100;
  } else if (hasEarlyOnset(details)) {
    base = 30;
  } else if (majorCount >= 2) {
    base = 40;
  } else if (majorCount === 1) {
    base = 60;
  } else if (minorCount === 1) {
    base = 80;
  } else {
    base = 60;
  }

  const withDetailBonus = details ? base + 5 : base;
  return clamp(round(withDetailBonus), 0, 100);
}

function dependentsScore(value) {
  const normalized = normalizeText(value);
  if (normalized === "0") return 100;
  if (normalized === "1" || normalized === "2") return 85;
  if (normalized === "3") return 70;
  if (normalized === "4" || normalized === "4+") return 60;
  return 85;
}

function migrationScore(form) {
  if (normalizeText(form.livedAbroad) !== "oui") return 100;
  const countries = String(form.otherCountries || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (countries.length <= 1) return 85;
  return 70;
}

function durationScore(duration) {
  const normalized = normalizeText(duration);
  if (normalized.includes("plus de 10")) return 100;
  if (normalized.includes("6–10") || normalized.includes("6-10")) return 85;
  if (normalized.includes("1–5") || normalized.includes("1-5")) return 70;
  if (normalized.includes("moins")) return 70;
  return 85;
}

function languageScore(value) {
  const normalized = normalizeText(value);
  if (normalized === "1") return 80;
  if (normalized === "2" || normalized === "3") return 90;
  if (normalized.includes("4")) return 100;
  return 90;
}

function calculateLifestyleScore(form) {
  const score =
    (0.3 * dependentsScore(form.dependentsCount)) +
    (0.25 * migrationScore(form)) +
    (0.25 * durationScore(form.currentResidenceDuration)) +
    (0.2 * languageScore(form.spokenLanguagesCount));

  return clamp(round(score), 0, 100);
}

const goalPoints = {
  "Comprendre mon corps": 20,
  "Prendre de meilleures décisions de vie": 20,
  "Préparer une transition de vie": 15,
  "Suivre les évolutions dans le temps": 25,
  "Contribuer à la recherche": 20,
};

function calculateEngagementScore(form) {
  const goals = Array.isArray(form.intentions) ? form.intentions : [];
  const sum = goals.reduce((acc, goal) => acc + (goalPoints[goal] || 0), 0);
  return clamp(round(sum), 0, 100);
}

function computeDynamicRequiredFields(form) {
  const requiredChecks = [
    Boolean(form.intentions?.length),
    Boolean(form.sexAssignedAtBirth),
    Boolean(form.birthDate),
    Boolean(form.ethnicity),
    Boolean(form.weightKg),
    Boolean(form.heightCm),
    Boolean(form.bloodType),
    Boolean(form.dependentsCount),
    Boolean(form.countryOfBirth),
    Boolean(form.currentCountry),
    Boolean(form.currentResidenceDuration),
    Boolean(form.livedAbroad),
    Boolean(form.motherTongue),
    Boolean(form.homePrimaryLanguage),
    Boolean(form.spokenLanguagesCount),
    Boolean(form.heardFrom),
    Boolean(String(form.currentConditions || "").trim()),
    Boolean(form.familyHistoryCategories?.length),
    Boolean(form.hadSurgery),
    Boolean(form.pregnancyStatus),
    Boolean(form.hasImplant),
    Boolean(form.hospitalizedInLastFiveYears),
    Boolean(form.seesSpecialist),
    Boolean(form.takesPrescriptionMedication),
    Boolean(form.takesNonPrescriptionMedication),
    Boolean(form.hasDrugAllergies),
  ];

  if (normalizeText(form.hasDrugAllergies) === "oui") {
    requiredChecks.push(Boolean(String(form.otherMedicationAllergy || "").trim()));
  }

  if (normalizeText(form.livedAbroad) === "oui") {
    requiredChecks.push(Boolean(String(form.otherCountries || "").trim()));
  }

  if (normalizeText(form.hadSurgery) === "oui") {
    requiredChecks.push(Boolean(String(form.surgeryType || "").trim()));
    requiredChecks.push(Boolean(String(form.surgeryYear || "").trim()));
  }

  if (normalizeText(form.hasImplant) === "oui") {
    requiredChecks.push(Boolean(String(form.implantType || "").trim()));
  }

  if (normalizeText(form.hospitalizedInLastFiveYears) === "oui") {
    requiredChecks.push(Boolean(String(form.hospitalizationReason || "").trim()));
    requiredChecks.push(Boolean(String(form.hospitalizationDuration || "").trim()));
  }

  if (normalizeText(form.seesSpecialist) === "oui") {
    requiredChecks.push(Boolean(String(form.specialistType || "").trim()));
    requiredChecks.push(Boolean(String(form.specialistFrequency || "").trim()));
  }

  const answered = requiredChecks.filter(Boolean).length;
  const total = requiredChecks.length;

  return { answered, total };
}

function riskLevelFromScore(score) {
  if (score >= 80) return "Low";
  if (score >= 60) return "Moderate";
  if (score >= 40) return "Elevated";
  return "High";
}

export function computePreventiveHealthRiskScore(form) {
  const biological = calculateBiologicalScore(form);
  const medical = calculateMedicalScore(form);
  const family = calculateFamilyScore(form);
  const lifestyle = calculateLifestyleScore(form);
  const engagement = calculateEngagementScore(form);

  const finalScore =
    (0.25 * biological) +
    (0.3 * medical) +
    (0.15 * family) +
    (0.15 * lifestyle) +
    (0.15 * engagement);

  const confidenceSource = computeDynamicRequiredFields(form);
  const confidence = confidenceSource.total > 0 ? round((confidenceSource.answered / confidenceSource.total) * 100) : 0;

  return {
    final_score: clamp(round(finalScore), 0, 100),
    risk_level: riskLevelFromScore(round(finalScore)),
    breakdown: {
      biological,
      medical,
      family,
      lifestyle,
      engagement,
    },
    confidence: clamp(confidence, 0, 100),
  };
}
