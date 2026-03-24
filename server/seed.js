const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Tractor = require('./models/Tractor');
const Usage = require('./models/Usage');

dotenv.config();

// Sample tractor data (Mahindra Swaraj models)
const tractorData = [
  {
    name: 'Swaraj 744 FE',
    model: '744 FE',
    purchaseDate: new Date('2022-03-15'),
    lastServiceDate: new Date('2024-01-10'),
    status: 'Active'
  },
  {
    name: 'Swaraj 963 FE',
    model: '963 FE',
    purchaseDate: new Date('2021-08-20'),
    lastServiceDate: new Date('2023-11-05'),
    status: 'Active'
  },
  {
    name: 'Swaraj 855 FE',
    model: '855 FE',
    purchaseDate: new Date('2023-01-10'),
    lastServiceDate: new Date('2024-02-20'),
    status: 'Active'
  },
  {
    name: 'Swaraj 735 XT',
    model: '735 XT',
    purchaseDate: new Date('2020-05-25'),
    lastServiceDate: new Date('2023-08-15'),
    status: 'Active'
  },
  {
    name: 'Swaraj 724 XM ORCHARD',
    model: '724 XM',
    purchaseDate: new Date('2022-11-30'),
    lastServiceDate: new Date('2024-01-25'),
    status: 'Active'
  },
  {
    name: 'Swaraj 969 FE',
    model: '969 FE',
    purchaseDate: new Date('2019-07-15'),
    lastServiceDate: new Date('2023-06-10'),
    status: 'Maintenance'
  }
];

// Generate random usage data
const generateUsageData = (tractorId, numDays = 60) => {
  const usageData = [];
  const today = new Date();

  for (let i = numDays; i >= 0; i--) {
    // 70% chance of usage on any given day
    if (Math.random() > 0.3) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      const hoursUsed = Math.round((Math.random() * 8 + 2) * 10) / 10; // 2-10 hours
      const fuelConsumed = Math.round((hoursUsed * (Math.random() * 2 + 2)) * 10) / 10; // 2-4 liters per hour

      usageData.push({
        tractorId,
        hoursUsed,
        fuelConsumed,
        date,
        operator: ['Rajesh Kumar', 'Amit Singh', 'Vikram Sharma', 'Suresh Patel'][Math.floor(Math.random() * 4)],
        notes: ['Field plowing', 'Harvesting', 'Transportation', 'Irrigation work', 'General farm work'][Math.floor(Math.random() * 5)]
      });
    }
  }

  return usageData;
};

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tractor_fleet');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Tractor.deleteMany({});
    await Usage.deleteMany({});
    console.log('Cleared existing data');

    // Insert tractors
    const insertedTractors = await Tractor.insertMany(tractorData);
    console.log(`Inserted ${insertedTractors.length} tractors`);

    // Generate and insert usage data for each tractor
    let totalUsageLogs = 0;
    for (const tractor of insertedTractors) {
      const usageData = generateUsageData(tractor._id, 60);

      if (usageData.length > 0) {
        await Usage.insertMany(usageData);
        totalUsageLogs += usageData.length;

        // Update tractor totals
        const totalHours = usageData.reduce((sum, u) => sum + u.hoursUsed, 0);
        const totalFuel = usageData.reduce((sum, u) => sum + u.fuelConsumed, 0);

        await Tractor.findByIdAndUpdate(tractor._id, {
          totalUsageHours: Math.round(totalHours * 10) / 10,
          totalFuelConsumed: Math.round(totalFuel * 10) / 10
        });
      }
    }

    console.log(`Inserted ${totalUsageLogs} usage logs`);
    console.log('\n✅ Database seeded successfully!');
    console.log('\nSample data summary:');
    console.log(`- Tractors: ${insertedTractors.length}`);
    console.log(`- Usage logs: ${totalUsageLogs}`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
