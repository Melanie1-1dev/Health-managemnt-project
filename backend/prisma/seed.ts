import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding HealthConnect Rwanda database...');

  const password = await bcrypt.hash('password123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@healthconnect.rw' },
    update: {},
    create: {
      email: 'admin@healthconnect.rw',
      password,
      firstName: 'Jean',
      lastName: 'Mukamana',
      role: 'ADMIN',
      phone: '+250788000001',
      district: 'Kigali',
    },
  });

  const provider = await prisma.user.upsert({
    where: { email: 'dr.kagame@healthconnect.rw' },
    update: {},
    create: {
      email: 'dr.kagame@healthconnect.rw',
      password,
      firstName: 'Patrick',
      lastName: 'Kagame',
      role: 'PROVIDER',
      phone: '+250788000002',
      district: 'Kigali',
    },
  });

  const chw = await prisma.user.upsert({
    where: { email: 'chw@healthconnect.rw' },
    update: {},
    create: {
      email: 'chw@healthconnect.rw',
      password,
      firstName: 'Marie',
      lastName: 'Uwimana',
      role: 'CHW',
      phone: '+250788000003',
      district: 'Musanze',
    },
  });

  const patient = await prisma.user.upsert({
    where: { email: 'patient@healthconnect.rw' },
    update: {},
    create: {
      email: 'patient@healthconnect.rw',
      password,
      firstName: 'Alice',
      lastName: 'Mutesi',
      role: 'PATIENT',
      phone: '+250788000004',
      district: 'Kigali',
      language: 'en',
    },
  });

  const facilities = [
    { name: 'King Faisal Hospital', type: 'Hospital', district: 'Kigali', address: 'KG 544 St, Kigali', phone: '+250788123456', latitude: -1.9441, longitude: 30.0619, services: 'Emergency,Surgery,Maternity,Pediatrics', isEmergency: true },
    { name: 'CHUK - Centre Hospitalier Universitaire', type: 'Hospital', district: 'Kigali', address: 'KN 4 Ave, Kigali', phone: '+250788234567', latitude: -1.9536, longitude: 30.0606, services: 'Emergency,General Medicine,Surgery', isEmergency: true },
    { name: 'Kibagabaga District Hospital', type: 'Hospital', district: 'Kigali', address: 'Kibagabaga, Kigali', phone: '+250788345678', latitude: -1.9197, longitude: 30.1128, services: 'General Medicine,Maternity,Pediatrics', isEmergency: true },
    { name: 'Ruhengeri Referral Hospital', type: 'Hospital', district: 'Musanze', address: 'Musanze Town', phone: '+250788456789', latitude: -1.4992, longitude: 29.6344, services: 'General Medicine,Emergency,Maternity', isEmergency: true },
    { name: 'Butaro District Hospital', type: 'Hospital', district: 'Burera', address: 'Butaro, Burera', phone: '+250788567890', latitude: -1.6183, longitude: 29.7897, services: 'General Medicine,Oncology', isEmergency: false },
    { name: 'Kacyiru Health Center', type: 'Health Center', district: 'Kigali', address: 'Kacyiru, Kigali', phone: '+250788678901', latitude: -1.9369, longitude: 30.0822, services: 'Primary Care,Vaccination,ANC', isEmergency: false },
    { name: 'Remera Health Center', type: 'Health Center', district: 'Kigali', address: 'Remera, Kigali', phone: '+250788789012', latitude: -1.9597, longitude: 30.1128, services: 'Primary Care,Family Planning', isEmergency: false },
    { name: 'Nyamata Health Center', type: 'Health Center', district: 'Bugesera', address: 'Nyamata, Bugesera', phone: '+250788890123', latitude: -2.1536, longitude: 30.1236, services: 'Primary Care,Maternity', isEmergency: false },
  ];

  for (const f of facilities) {
    await prisma.healthFacility.create({ data: f });
  }

  const emergencyContacts = [
    { name: 'Emergency Services', phone: '912', type: 'Emergency', district: 'National' },
    { name: 'Ambulance', phone: '912', type: 'Ambulance', district: 'National' },
    { name: 'Police', phone: '112', type: 'Police', district: 'National' },
    { name: 'Fire Brigade', phone: '111', type: 'Fire', district: 'National' },
    { name: 'Mental Health Helpline', phone: '105', type: 'Mental Health', district: 'National' },
    { name: 'Rwanda Biomedical Centre', phone: '+250788303040', type: 'Health Authority', district: 'Kigali' },
  ];

  for (const c of emergencyContacts) {
    await prisma.emergencyContact.create({ data: c });
  }

  const tips = [
    { title: 'Wash Your Hands Regularly', titleRw: 'Koza amaboko yawe buri gihe', content: 'Wash hands with soap for at least 20 seconds to prevent infections.', contentRw: 'Koza amaboko n\'isabune nibura amasegonda 20 kugira ngo wirinde indwara.', category: 'hygiene', targetRole: 'all' },
    { title: 'Get Vaccinated', titleRw: 'Jya wikingira', content: 'Keep up with recommended vaccinations for you and your children.', contentRw: 'Komeza gukurikirana inkingo zawe n\'iz\'abana bawe.', category: 'prevention', targetRole: 'all' },
    { title: 'Malaria Prevention', titleRw: 'Kwirinda malariya', content: 'Sleep under insecticide-treated nets and remove standing water near your home.', contentRw: 'Rya munsi y\'urutoki rw\'inzoka kandi ukuremo amazi ahagaze hafi y\'urugo.', category: 'prevention', targetRole: 'all' },
    { title: 'Pregnancy Nutrition', titleRw: 'Indyo mu bwiyongere', content: 'Eat iron-rich foods and take prescribed supplements during pregnancy.', contentRw: 'Kurya indyo irimo ife no gufata imiti y\'ubuvuzi mu gihe uri mu bwiyongere.', category: 'maternal', targetRole: 'patient' },
    { title: 'Mental Wellness', titleRw: 'Ubuzima bwo mu mutwe', content: 'Take time daily for self-care. Talk to someone if you feel overwhelmed.', contentRw: 'Fata igihe buri munsi wo kwita ku buzima bwawe. Vugana n\'umuntu niba wiyumva nabi.', category: 'mental', targetRole: 'all' },
    { title: 'Child Immunization Schedule', titleRw: 'Gahunda yo gukingira abana', content: 'Follow the national immunization schedule: BCG at birth, DPT at 6 weeks, measles at 9 months.', contentRw: 'Kurikirana gahunda y\'igihugu yo gukingira: BCG iyo wavukiye, DPT mu byumweru 6, ibirabura mu mezi 9.', category: 'maternal', targetRole: 'patient' },
  ];

  for (const tip of tips) {
    await prisma.healthTip.create({ data: tip });
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  await prisma.appointment.create({
    data: {
      patientId: patient.id,
      providerId: provider.id,
      date: tomorrow,
      time: '10:00',
      reason: 'General check-up',
      status: 'CONFIRMED',
    },
  });

  await prisma.medication.create({
    data: {
      userId: patient.id,
      name: 'Paracetamol',
      dosage: '500mg',
      frequency: 'Twice daily',
      times: JSON.stringify(['08:00', '20:00']),
      startDate: new Date(),
    },
  });

  await prisma.pregnancyRecord.create({
    data: {
      userId: patient.id,
      dueDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
      currentWeek: 24,
      weight: 65,
    },
  });

  await prisma.moodEntry.createMany({
    data: [
      { userId: patient.id, mood: 4, stress: 2, sleep: 7 },
      { userId: patient.id, mood: 3, stress: 3, sleep: 6 },
      { userId: patient.id, mood: 5, stress: 1, sleep: 8 },
    ],
  });

  await prisma.diseaseReport.create({
    data: {
      userId: patient.id,
      symptoms: 'Fever, headache, body aches',
      location: 'Kacyiru Sector',
      district: 'Kigali',
      description: 'Multiple cases reported in neighborhood',
      severity: 'medium',
    },
  });

  console.log('✅ Seed complete!');
  console.log('\nDemo accounts (password: password123):');
  console.log('  Admin:    admin@healthconnect.rw');
  console.log('  Provider: dr.kagame@healthconnect.rw');
  console.log('  CHW:      chw@healthconnect.rw');
  console.log('  Patient:  patient@healthconnect.rw');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
