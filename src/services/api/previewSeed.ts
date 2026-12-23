import type {
  AppointmentRecord,
  BlockedSlot,
  DoctorItem,
  DoctorScheduleDay,
  NotificationLog,
  PatientRecord,
  ServiceItem,
} from '@/types'

function defaultWeeklySchedule(): DoctorScheduleDay[] {
  // Algeria clinic pattern default: Sun–Thu working, Fri–Sat closed (editable in Admin)
  return [
    { dayOfWeek: 0, isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:30', breakEnd: '13:30' },
    { dayOfWeek: 1, isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:30', breakEnd: '13:30' },
    { dayOfWeek: 2, isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:30', breakEnd: '13:30' },
    { dayOfWeek: 3, isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:30', breakEnd: '13:30' },
    { dayOfWeek: 4, isWorking: true, startTime: '09:00', endTime: '15:00', breakStart: null, breakEnd: null },
    { dayOfWeek: 5, isWorking: false, startTime: '09:00', endTime: '13:00', breakStart: null, breakEnd: null },
    { dayOfWeek: 6, isWorking: false, startTime: '09:00', endTime: '13:00', breakStart: null, breakEnd: null },
  ]
}

export const SEED_SERVICES: ServiceItem[] = [
  {
    id: 'srv-general',
    slug: 'general-dentistry',
    category: 'general',
    name: {
      fr: 'Dentisterie générale',
      en: 'General Dentistry',
      ar: 'طب الأسنان العام',
    },
    description: {
      fr: 'Consultations de prévention, bilans bucco-dentaires complets et soins conservateurs adaptés à chaque situation.',
      en: 'Preventive consultations, comprehensive oral check-ups, and restorative care tailored to each patient.',
      ar: 'استشارات وقائية وفحوصات شاملة وعلاجات محافظة مصممة لكل مريض.',
    },
    benefits: {
      fr: ['Bilan clinique structuré', 'Approche préventive et conservatrice', 'Explication claire du plan de soin'],
      en: ['Structured clinical check-up', 'Preventive, tooth-preserving focus', 'Clear treatment explanation'],
      ar: ['فحص سريري منظم', 'تركيز على الوقاية والحفاظ على الأسنان', 'شرح واضح لخطة العلاج'],
    },
    durationMinutes: 30,
    imageUrl: '/images/consultation-room.jpg',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'srv-hygiene',
    slug: 'dental-hygiene',
    category: 'hygiene',
    name: {
      fr: 'Hygiène dentaire',
      en: 'Dental Hygiene',
      ar: 'نظافة وصحة الفم',
    },
    description: {
      fr: 'Détartrage doux, polissage et conseils personnalisés pour entretenir durablement la santé de vos dents et gencives.',
      en: 'Gentle scaling, polishing, and personalized guidance to preserve healthy teeth and gums long term.',
      ar: 'إزالة الجير وتلميع الأسنان وإرشادات مخصصة للحفاظ على صحة الأسنان واللثة.',
    },
    benefits: {
      fr: ['Élimination de la plaque et du tartre', 'Prévention des inflammations gingivales', 'Recommandations d’entretien adaptées'],
      en: ['Plaque and tartar removal', 'Prevention of gum irritation', 'Tailored daily hygiene advice'],
      ar: ['إزالة البلاك والجير', 'الوقاية من التهاب اللثة', 'نصائح يومية مخصصة للعناية'],
    },
    durationMinutes: 30,
    imageUrl: '/images/dental-hygiene-care.jpg',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'srv-orthodontics',
    slug: 'orthodontics',
    category: 'orthodontics',
    name: {
      fr: 'Orthodontie',
      en: 'Orthodontics',
      ar: 'تقويم الأسنان',
    },
    description: {
      fr: 'Évaluation et suivi de l’alignement dentaire pour enfants, adolescents et adultes.',
      en: 'Assessment and alignment care for children, teenagers, and adults.',
      ar: 'تقييم ومتابعة اصطفاف الأسنان للأطفال والمراهقين والبالغين.',
    },
    benefits: {
      fr: ['Bilan occlusal complet', 'Options adaptées à l’âge et au mode de vie', 'Suivi régulier et planifié'],
      en: ['Comprehensive bite assessment', 'Age-appropriate alignment options', 'Structured follow-up visits'],
      ar: ['تقييم شامل للإطباق', 'خيارات مناسبة لمختلف الأعمار', 'متابعة دورية منظمة'],
    },
    durationMinutes: 45,
    imageUrl: '/images/dental-equipment.jpg',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'srv-implants',
    slug: 'dental-implants',
    category: 'implants',
    name: {
      fr: 'Implantologie',
      en: 'Dental Implants',
      ar: 'زراعة الأسنان',
    },
    description: {
      fr: 'Consultation implantaire et planification personnalisée pour remplacer durablement une ou plusieurs dents absentes.',
      en: 'Implant consultations and personalized planning for durable replacement of missing teeth.',
      ar: 'استشارات زراعة الأسنان وتخطيط مخصص لتعويض الأسنان المفقودة بشكل دائم.',
    },
    benefits: {
      fr: ['Étude préalable individualisée', 'Intégration fonctionnelle et naturelle', 'Accompagnement à chaque étape'],
      en: ['Individualized pre-treatment study', 'Functional, natural integration', 'Guidance at every stage'],
      ar: ['دراسة أولية مخصصة', 'اندماج وظيفي وطبيعي', 'مرافقة في كل مرحلة'],
    },
    durationMinutes: 60,
    imageUrl: '/images/dental-equipment.jpg',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'srv-cosmetic',
    slug: 'cosmetic-dentistry',
    category: 'cosmetic',
    name: {
      fr: 'Esthétique dentaire',
      en: 'Cosmetic Dentistry',
      ar: 'تجميل الأسنان',
    },
    description: {
      fr: 'Approche esthétique conservatrice visant un sourire naturel, équilibré et harmonieux.',
      en: 'Conservative aesthetic planning designed for a natural, balanced, harmonious smile.',
      ar: 'تخطيط تجميلي محافظ يمنح ابتسامة طبيعية ومتوازنة.',
    },
    benefits: {
      fr: ['Étude de l’harmonie du sourire', 'Respect de la structure dentaire', 'Rendu discret et naturel'],
      en: ['Smile harmony evaluation', 'Respect for natural tooth structure', 'Subtle, natural results'],
      ar: ['دراسة تناسق الابتسامة', 'الحفاظ على بنية السن الطبيعية', 'نتائج هادئة وطبيعية'],
    },
    durationMinutes: 45,
    imageUrl: '/images/dental-hygiene-care.jpg',
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'srv-whitening',
    slug: 'teeth-whitening',
    category: 'cosmetic',
    name: {
      fr: 'Blanchiment dentaire',
      en: 'Teeth Whitening',
      ar: 'تبييض الأسنان',
    },
    description: {
      fr: 'Éclaircissement dentaire encadré au cabinet après vérification de la santé bucco-dentaire.',
      en: 'Supervised in-clinic whitening performed after confirming healthy enamel and gums.',
      ar: 'تبييض أسنان آمن تحت إشراف الطبيب بعد التأكد من صحة الأسنان واللثة.',
    },
    benefits: {
      fr: ['Protocole contrôlé par le praticien', 'Contrôle préalable de la sensibilité', 'Résultat homogène et progressif'],
      en: ['Practitioner-monitored protocol', 'Prior sensitivity screening', 'Even, gradual brightening'],
      ar: ['بروتوكول تحت إشراف الطبيب', 'فحص مسبق لحساسية الأسنان', 'نتيجة متجانسة وتدريجية'],
    },
    durationMinutes: 45,
    imageUrl: '/images/dental-hygiene-care.jpg',
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'srv-surgery',
    slug: 'dental-surgery',
    category: 'surgery',
    name: {
      fr: 'Chirurgie dentaire',
      en: 'Dental Surgery',
      ar: 'جراحة الأسنان',
    },
    description: {
      fr: 'Actes chirurgicaux bucco-dentaires planifiés avec rigueur, protocole d’hygiène strict et suivi attentif.',
      en: 'Carefully planned oral surgery procedures with strict hygiene protocols and attentive follow-up.',
      ar: 'إجراءات جراحية فموية مخططة بدقة وفق معايير تعقيم صارمة ومتابعة مستمرة.',
    },
    benefits: {
      fr: ['Préparation et information préopératoires', 'Environnement calme et maîtrisé', 'Consignes de suivi claires'],
      en: ['Clear pre-procedure preparation', 'Calm, controlled clinical setting', 'Detailed aftercare guidance'],
      ar: ['تحضير وتوضيح مسبق للإجراء', 'بيئة علاجية هادئة ومنضبطة', 'إرشادات واضحة بعد العملية'],
    },
    durationMinutes: 60,
    imageUrl: '/images/consultation-room.jpg',
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 'srv-pediatric',
    slug: 'pediatric-dentistry',
    category: 'pediatric',
    name: {
      fr: 'Pédodontie',
      en: 'Pediatric Dentistry',
      ar: 'طب أسنان الأطفال',
    },
    description: {
      fr: 'Prévention et soins tout en douceur conçus pour mettre les enfants en confiance dès les premières visites.',
      en: 'Gentle preventive care crafted to help children feel calm and confident from their earliest visits.',
      ar: 'رعاية وقائية لطيفة تهدف إلى طمأنة الأطفال وبناء ثقتهم منذ الزيارات الأولى.',
    },
    benefits: {
      fr: ['Accueil bienveillant et rassurant', 'Apprentissage des bons réflexes d’hygiène', 'Suivi de la croissance dentaire'],
      en: ['Calm, reassuring environment', 'Early hygiene habit coaching', 'Dental development tracking'],
      ar: ['استقبال هادئ ومطمئن', 'غرس عادات النظافة مبكراً', 'متابعة نمو الأسنان'],
    },
    durationMinutes: 30,
    imageUrl: '/images/reception-lounge.jpg',
    isActive: true,
    sortOrder: 8,
  },
  {
    id: 'srv-periodontics',
    slug: 'periodontics',
    category: 'periodontics',
    name: {
      fr: 'Parodontologie',
      en: 'Periodontics',
      ar: 'علاج اللثة',
    },
    description: {
      fr: 'Dépistage, soins et suivi des gencives et des tissus de soutien de la dent.',
      en: 'Assessment, care, and long-term maintenance of gum and supporting tissue health.',
      ar: 'فحص وعلاج ومتابعة صحة اللثة والأنسجة الداعمة للأسنان.',
    },
    benefits: {
      fr: ['Diagnostic parodontal ciblé', 'Stabilisation durable de la santé gingivale', 'Plan de maintenance régulier'],
      en: ['Targeted gum assessment', 'Ongoing tissue stability support', 'Structured maintenance plan'],
      ar: ['تقييم دقيق للثة', 'دعم استقرار الأنسجة الداعمة', 'خطة صيانة دورية'],
    },
    durationMinutes: 45,
    imageUrl: '/images/consultation-room.jpg',
    isActive: true,
    sortOrder: 9,
  },
]

/**
 * Placeholder practitioner profiles so the booking engine & admin scheduler
 * work immediately before the clinic supplies verified team photos & names.
 * Clearly flagged `isPlaceholder: true` so nothing is presented as a real doctor.
 */
export const SEED_DOCTORS: DoctorItem[] = [
  {
    id: 'doc-template-1',
    fullName: 'Praticien 1 (à confirmer)',
    title: {
      fr: 'Profil à compléter par la clinique',
      en: 'Profile to be confirmed by clinic',
      ar: 'ملف طبيب قيد التأكيد من العيادة',
    },
    specialty: {
      fr: 'Dentisterie générale & Hygiène',
      en: 'General Dentistry & Hygiene',
      ar: 'طب الأسنان العام ونظافة الفم',
    },
    bio: {
      fr: 'Emplacement réservé au profil vérifié du praticien (nom, parcours, diplômes et photo à ajouter depuis l’administration).',
      en: 'Reserved slot for a verified practitioner profile (name, credentials, bio, and portrait editable via Admin).',
      ar: 'مساحة مخصصة لإدراج بيانات الطبيب الموثقة (الاسم، السيرة، التخصص والصورة عبر لوحة الإدارة).',
    },
    photoUrl: null,
    serviceIds: ['srv-general', 'srv-hygiene', 'srv-pediatric', 'srv-whitening', 'srv-cosmetic'],
    schedules: defaultWeeklySchedule(),
    isActive: true,
    isPlaceholder: true,
  },
  {
    id: 'doc-template-2',
    fullName: 'Praticien 2 (à confirmer)',
    title: {
      fr: 'Profil à compléter par la clinique',
      en: 'Profile to be confirmed by clinic',
      ar: 'ملف طبيب قيد التأكيد من العيادة',
    },
    specialty: {
      fr: 'Orthodontie & Esthétique',
      en: 'Orthodontics & Aesthetics',
      ar: 'تقويم وتجميل الأسنان',
    },
    bio: {
      fr: 'Emplacement réservé au profil vérifié du praticien spécialiste (modifiable depuis l’espace administrateur).',
      en: 'Reserved slot for a verified specialist profile (editable from the admin dashboard).',
      ar: 'مساحة مخصصة لإدراج بيانات طبيب مختص موثقة (قابلة للتعديل من لوحة الإدارة).',
    },
    photoUrl: null,
    serviceIds: ['srv-orthodontics', 'srv-cosmetic', 'srv-whitening', 'srv-general'],
    schedules: defaultWeeklySchedule(),
    isActive: true,
    isPlaceholder: true,
  },
  {
    id: 'doc-template-3',
    fullName: 'Praticien 3 (à confirmer)',
    title: {
      fr: 'Profil à compléter par la clinique',
      en: 'Profile to be confirmed by clinic',
      ar: 'ملف طبيب قيد التأكيد من العيادة',
    },
    specialty: {
      fr: 'Implantologie, Chirurgie & Parodontologie',
      en: 'Implants, Surgery & Periodontics',
      ar: 'زراعة وجراحة وعلاج اللثة',
    },
    bio: {
      fr: 'Emplacement réservé au profil vérifié du praticien chirurgien-dentiste (modifiable depuis l’espace administrateur).',
      en: 'Reserved slot for a verified surgical practitioner profile (editable from the admin dashboard).',
      ar: 'مساحة مخصصة لإدراج بيانات طبيب الجراحة والزراعة الموثقة (قابلة للتعديل من لوحة الإدارة).',
    },
    photoUrl: null,
    serviceIds: ['srv-implants', 'srv-surgery', 'srv-periodontics', 'srv-general'],
    schedules: defaultWeeklySchedule(),
    isActive: true,
    isPlaceholder: true,
  },
]

export const SEED_PATIENTS: PatientRecord[] = []
export const SEED_APPOINTMENTS: AppointmentRecord[] = []
export const SEED_BLOCKED_SLOTS: BlockedSlot[] = []
export const SEED_NOTIFICATIONS: NotificationLog[] = []

