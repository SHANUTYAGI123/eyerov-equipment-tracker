import { Equipment } from '../models/Equipment';
import { User } from '../models/User';

export async function seedInitialData(): Promise<void> {
  let admin = await User.findOne({ email: 'admin@eyerov.com' });
  if (!admin) {
    admin = await User.create({
      name: 'R&D Lead Admin',
      email: 'admin@eyerov.com',
      password: 'AdminPassword123!',
      role: 'ADMIN',
    });
  }

  const operator = await User.findOne({ email: 'operator@eyerov.com' });
  if (!operator) {
    await User.create({
      name: 'Field ROV Operator',
      email: 'operator@eyerov.com',
      password: 'OperatorPassword123!',
      role: 'OPERATOR',
    });
  }

  const equipmentCount = await Equipment.countDocuments();
  if (equipmentCount === 0) {
    const seedItems = [
      {
        name: 'EyeROV TUNA-01 Main HD Camera',
        type: 'Camera',
        status: 'OPERATIONAL',
        createdBy: admin._id,
      },
      {
        name: 'BlueRobotics T200 Port Thruster',
        type: 'Thruster',
        status: 'OPERATIONAL',
        createdBy: admin._id,
      },
      {
        name: 'Waterlinked DVL A50 Velocity Sensor',
        type: 'Sensor',
        status: 'UNDER_MAINTENANCE',
        createdBy: admin._id,
      },
      {
        name: '4S 18Ah Li-Ion Subsea Battery Pack #04',
        type: 'Battery',
        status: 'OPERATIONAL',
        createdBy: admin._id,
      },
      {
        name: 'Subsea Fiber Tether Telemetry Link',
        type: 'Communication',
        status: 'FAULTY',
        createdBy: admin._id,
      },
      {
        name: 'Topside Dual-Joystick ROV Console',
        type: 'Controller',
        status: 'OPERATIONAL',
        createdBy: admin._id,
      },
      {
        name: 'Ping360 Scanning Imaging Sonar',
        type: 'Sensor',
        status: 'OPERATIONAL',
        createdBy: admin._id,
      },
      {
        name: 'Legacy Depth Transducer Gen-1',
        type: 'Sensor',
        status: 'DECOMMISSIONED',
        createdBy: admin._id,
      },
    ];

    for (const item of seedItems) {
      await Equipment.create(item);
    }
  } else {
    // Backfill or upgrade legacy EQ-* assetCodes to subsystem-prefixed codes
    const itemsToUpdate = await Equipment.find({
      $or: [
        { assetCode: { $exists: false } },
        { assetCode: '' },
        { assetCode: null },
        { assetCode: /^EQ-/ },
      ],
    }).sort({ createdAt: 1 });
    for (const item of itemsToUpdate) {
      item.assetCode = '';
      await item.save();
    }
  }
}
