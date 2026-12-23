-- =============================================================================
-- Dentelia Dental Center — Reference Seed Data (TO BE CONFIRMED BY CLINIC)
-- Do NOT ship placeholder doctor names/schedules to production without
-- explicit approval and real details from Dentelia Dental Center.
-- =============================================================================

insert into public.clinics (slug, name, timezone)
values ('dentelia-main', 'Dentelia Dental Center', 'Africa/Algiers')
on conflict (slug) do nothing;

-- Proposed treatment categories (activate only confirmed clinic specialties)
with clinic as (select id from public.clinics where slug = 'dentelia-main' limit 1)
insert into public.services (
  clinic_id, slug, category,
  name_fr, name_en, name_ar,
  description_fr, description_en, description_ar,
  duration_minutes, sort_order, is_active
)
select
  clinic.id, v.slug, v.category,
  v.name_fr, v.name_en, v.name_ar,
  v.desc_fr, v.desc_en, v.desc_ar,
  v.duration, v.sort_order, true
from clinic
cross join (values
  ('general-dentistry', 'general', 'Dentisterie générale', 'General Dentistry', 'طب الأسنان العام',
   'Consultations de prévention, bilans complets et soins conservateurs adaptés à chaque patient.',
   'Preventive consultations, comprehensive check-ups, and restorative care tailored to each patient.',
   'استشارات وقائية وفحوصات شاملة وعلاجات محافظة مصممة لكل مريض.', 30, 1),
  ('dental-hygiene', 'hygiene', 'Hygiène dentaire', 'Dental Hygiene', 'نظافة وصحة الفم',
   'Détartrage, polissage et conseils personnalisés pour préserver la santé bucco-dentaire.',
   'Scaling, polishing, and personalized guidance to preserve oral health.',
   'إزالة الجير وتلميع الأسنان وإرشادات وقائية للحفاظ على صحة الفم.', 30, 2),
  ('orthodontics', 'orthodontics', 'Orthodontie', 'Orthodontics', 'تقويم الأسنان',
   'Correction de l''alignement dentaire pour enfants, adolescents et adultes.',
   'Alignment correction for children, teenagers, and adults.',
   'تصحيح اصطفاف الأسنان للأطفال والمراهقين والبالغين.', 45, 3),
  ('dental-implants', 'implants', 'Implantologie', 'Dental Implants', 'زراعة الأسنان',
   'Étude implantaire et remplacement durable des dents manquantes.',
   'Implant assessment and durable replacement of missing teeth.',
   'تقييم زراعة الأسنان وتعويض الأسنان المفقودة بشكل دائم.', 60, 4),
  ('cosmetic-dentistry', 'cosmetic', 'Esthétique dentaire', 'Cosmetic Dentistry', 'تجميل الأسنان',
   'Approche esthétique respectueuse de l''harmonie naturelle de votre sourire.',
   'Aesthetic planning focused on natural smile harmony.',
   'تخطيط تجميلي يحافظ على التناغم الطبيعي للابتسامة.', 45, 5),
  ('teeth-whitening', 'cosmetic', 'Blanchiment dentaire', 'Teeth Whitening', 'تبييض الأسنان',
   'Éclaircissement dentaire encadré au cabinet après bilan préalable.',
   'Supervised in-clinic whitening following a clinical assessment.',
   'تبييض آمن تحت إشراف الطبيب بعد فحص أولي.', 45, 6),
  ('dental-surgery', 'surgery', 'Chirurgie dentaire', 'Dental Surgery', 'جراحة الأسنان',
   'Interventions chirurgicales bucco-dentaires planifiées dans un cadre rigoureux.',
   'Planned oral surgery procedures performed in a calm clinical setting.',
   'إجراءات جراحية فموية مخططة ضمن بيئة طبية دقيقة.', 60, 7),
  ('pediatric-dentistry', 'pediatric', 'Pédodontie', 'Pediatric Dentistry', 'طب أسنان الأطفال',
   'Soins et prévention pensés pour rassurer et accompagner les plus jeunes.',
   'Gentle care and prevention designed to comfort younger patients.',
   'رعاية وقائية لطيفة مصممة لطمأنة الأطفال ومرافقتهم.', 30, 8),
  ('periodontics', 'periodontics', 'Parodontologie', 'Periodontics', 'علاج اللثة',
   'Prévention et suivi des affections des gencives et tissus de soutien.',
   'Prevention and ongoing management of gum and supporting tissue health.',
   'الوقاية من أمراض اللثة والأنسجة الداعمة ومتابعتها.', 45, 9)
) as v(slug, category, name_fr, name_en, name_ar, desc_fr, desc_en, desc_ar, duration, sort_order)
on conflict (clinic_id, slug) do nothing;

