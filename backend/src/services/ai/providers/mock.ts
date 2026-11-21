import type {
  AIProvider,
  SymptomCheckInput,
  SymptomCheckResult,
  ChatInput,
  ChatResult,
  HealthTipInput,
  HealthTipResult,
} from '../index.js';

const SYMPTOM_DB: Record<string, { conditions: string[]; urgency: SymptomCheckResult['urgency'] }> = {
  fever: { conditions: ['Malaria', 'Typhoid', 'Common Cold', 'COVID-19'], urgency: 'medium' },
  headache: { conditions: ['Tension Headache', 'Migraine', 'Malaria', 'Dehydration'], urgency: 'low' },
  cough: { conditions: ['Common Cold', 'Bronchitis', 'Tuberculosis', 'COVID-19'], urgency: 'medium' },
  'chest pain': { conditions: ['Angina', 'Anxiety', 'Muscle Strain', 'Pneumonia'], urgency: 'high' },
  nausea: { conditions: ['Food Poisoning', 'Gastritis', 'Pregnancy', 'Malaria'], urgency: 'medium' },
  fatigue: { conditions: ['Anemia', 'Malaria', 'Depression', 'Thyroid Issues'], urgency: 'low' },
  diarrhea: { conditions: ['Gastroenteritis', 'Cholera', 'Food Poisoning', 'IBS'], urgency: 'medium' },
  rash: { conditions: ['Allergic Reaction', 'Measles', 'Eczema', 'Scabies'], urgency: 'medium' },
};

const DISCLAIMER_EN =
  'This is not a medical diagnosis. Please consult a healthcare professional for proper evaluation.';
const DISCLAIMER_RW =
  'Ibi si isuzuma ry\'ubuvuzi. Nyamuneka saba inama ku muganga w\'abanyamwuga kugira ngo uhabwe isuzuma ryuzuye.';

const WELLNESS_RESPONSES: Record<string, { en: string; rw: string }> = {
  default: {
    en: 'Thank you for your health question. Maintaining good hygiene, eating balanced meals, staying hydrated, and getting regular exercise are key to wellbeing. For specific concerns, please visit your nearest health center.',
    rw: 'Urakoze kubaza ikibazo cy\'ubuzima. Gukomeza isuku, kurya indyo iboneye, kunywa amazi menshi, no gukora imyitozo ngaruka ni ingenzi ku buzima bwiza. Ku bibazo byihariye, sura ibitaro byawe biri hafi.',
  },
  malaria: {
    en: 'Malaria is common in Rwanda. Use mosquito nets, apply repellent, and seek immediate care if you have fever, chills, and body aches. Free malaria testing is available at health centers.',
    rw: 'Malariya irakomeye mu Rwanda. Koresha urutoki, ukoreshe imiti itera inzoka gukuramo, kandi usabe ubuvuzi vuba niba ufite umuriro, gukonera, n\'ibibazo by\'umubiri. Isuzuma rya malariya ni ubuntu mu bitaro.',
  },
  pregnancy: {
    en: 'During pregnancy, attend all ANC visits, take iron and folic acid supplements, eat nutritious foods, and avoid alcohol. Report any bleeding or severe pain immediately.',
    rw: 'Mu gihe uri mu bwiyongere, jya gusura ibitaro ku bihe byose by\'ubuvuzi bwo gusuzuma inda, ufata iferu na acide folique, urya indyo iboneye, kandi wirinde inzoga. Menyesha ako kanya amaraso cyangwa ububabare bukabije.',
  },
  mental: {
    en: 'Mental health matters. Talk to someone you trust, practice deep breathing, maintain social connections, and seek professional help if feelings persist. You are not alone.',
    rw: 'Ubuzima bwo mu mutwe ni ingenzi. Vugana n\'umuntu uwo wizeye, kora imyitozo yo guhumeka deeply, komeza imibanire n\'abandi, kandi usabe ubufasha bw\'abanyamwuga niba wiyumva nabi kenshi. Nturi wenyine.',
  },
};

function matchTopic(message: string): string {
  const lower = message.toLowerCase();
  if (/malaria|umuriro|mosquito|inzoka/.test(lower)) return 'malaria';
  if (/pregnan|inda|baby|umwana|anc/.test(lower)) return 'pregnancy';
  if (/stress|anxiety|depress|mental|ubwoba|ihungabana/.test(lower)) return 'mental';
  return 'default';
}

export const mockProvider: AIProvider = {
  async checkSymptoms(input: SymptomCheckInput): Promise<SymptomCheckResult> {
    const lang = input.language || 'en';
    const matched = new Map<string, number>();

    for (const symptom of input.symptoms) {
      const key = Object.keys(SYMPTOM_DB).find((k) => symptom.toLowerCase().includes(k));
      if (key) {
        for (const c of SYMPTOM_DB[key].conditions) {
          matched.set(c, (matched.get(c) || 0) + 1);
        }
      }
    }

    const conditions = matched.size > 0
      ? [...matched.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([name, count]) => ({
            name,
            probability: count >= 2 ? 'High' : count === 1 ? 'Moderate' : 'Low',
            description: lang === 'rw'
              ? `${name} ishobora kuba imwe mu mpamvu — saba isuzuma ryuzuye.`
              : `${name} may be a possible cause — seek professional evaluation.`,
          }))
      : [{
          name: lang === 'rw' ? 'Ntibyashoboye kumenya' : 'Unspecified',
          probability: 'Low',
          description: lang === 'rw'
            ? 'Garuka ku muganga kugira ngo usuzumwe.'
            : 'Visit a health center for proper assessment.',
        }];

    let maxUrgency: SymptomCheckResult['urgency'] = 'low';
    for (const symptom of input.symptoms) {
      const key = Object.keys(SYMPTOM_DB).find((k) => symptom.toLowerCase().includes(k));
      if (key) {
        const u = SYMPTOM_DB[key].urgency;
        const order = ['low', 'medium', 'high', 'emergency'];
        if (order.indexOf(u) > order.indexOf(maxUrgency)) maxUrgency = u;
      }
    }

    const nextSteps = lang === 'rw'
      ? [
          'Sura ibitaro byawe biri hafi mu masaha 24.',
          'Nywa amazi menshi kandi wihanganire.',
          maxUrgency === 'high' ? 'Jya vuba ku bitaro cyangwa uhamagare 912.' : 'Komeza ukurikirane ibimenyetso.',
        ]
      : [
          'Visit your nearest health center within 24 hours.',
          'Stay hydrated and rest.',
          maxUrgency === 'high' ? 'Seek urgent care or call 912 immediately.' : 'Monitor your symptoms closely.',
        ];

    return {
      possibleConditions: conditions,
      urgency: maxUrgency,
      nextSteps,
      disclaimer: lang === 'rw' ? DISCLAIMER_RW : DISCLAIMER_EN,
    };
  },

  async chat(input: ChatInput): Promise<ChatResult> {
    const lang = input.language || 'en';
    const topic = matchTopic(input.message);
    const response = WELLNESS_RESPONSES[topic];

    return {
      reply: lang === 'rw' ? response.rw : response.en,
      language: lang,
      sources: ['WHO Guidelines', 'Rwanda MOH Health Resources'],
    };
  },

  async generatePersonalizedTips(input: HealthTipInput): Promise<HealthTipResult> {
    const lang = input.language || 'en';
    const role = input.userRole.toLowerCase();

    const tips = [
      {
        title: lang === 'rw' ? 'Kunywa amazi menshi' : 'Stay Hydrated',
        content: lang === 'rw'
          ? 'Kunywa nibura litiro 2-3 z\'amazi ku munsi kugira ngo ube wuzuye.'
          : 'Drink at least 2-3 liters of water daily to stay healthy.',
        category: 'wellness',
      },
      {
        title: lang === 'rw' ? 'Gusuzuma buri gihe' : 'Regular Check-ups',
        content: lang === 'rw'
          ? 'Jya gusura ibitaro byawe bya buri gihe n\'ubwo wiyumva neza.'
          : 'Visit your health center regularly even when you feel well.',
        category: 'prevention',
      },
    ];

    if (role === 'patient' || role === 'all') {
      tips.push({
        title: lang === 'rw' ? 'Indyo iboneye' : 'Balanced Nutrition',
        content: lang === 'rw'
          ? 'Kurya imboga, imbuto, n\'ibinyampeke byuzuye ife n\'vitamini.'
          : 'Eat vegetables, fruits, and whole grains rich in iron and vitamins.',
        category: 'nutrition',
      });
    }

    return { tips };
  },
};
