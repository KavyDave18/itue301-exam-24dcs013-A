const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const hubs = [
    { name: 'Ahmedabad Sorting Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Vadodara Dispatch Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Anand Closed Yard', city: 'Anand', pincode: '388001', isOperational: false }
  ];

  await Hub.deleteMany({});
  await Hub.insertMany(hubs);

  const agentEmail = 'agent@swiftparcel.local';
  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    await Customer.create({
      name: 'Rina Agent',
      email: agentEmail,
      password: await bcrypt.hash('agent123', 10),
      phone: '9876543210',
      role: 'agent'
    });
  }

  const demoEmail = 'kavy@swiftparcel.local';
  const existingCustomer = await Customer.findOne({ email: demoEmail });
  if (!existingCustomer) {
    await Customer.create({
      name: 'Kavy Dave',
      email: demoEmail,
      password: await bcrypt.hash('customer123', 10),
      phone: '9998887776',
      role: 'customer'
    });
  }

  console.log('Seed complete.');
  console.log('Hubs: Ahmedabad (open), Vadodara (open), Anand (closed)');
  console.log('Agent login:  agent@swiftparcel.local / agent123');
  console.log('Customer login: kavy@swiftparcel.local / customer123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
