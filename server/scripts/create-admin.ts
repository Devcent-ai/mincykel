import { AppDataSource } from "../src/data-source";
import { User, UserRole } from "../src/entities/User";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

/**
 * Script to create an admin user or set existing user as admin
 * Usage: npm run create-admin <email> <password> [firstName] [lastName]
 * Or: ts-node scripts/create-admin.ts <email> <password> [firstName] [lastName]
 */
async function generateUniqueReferralCode(): Promise<string> {
  let code: string;
  let isUnique = false;

  while (!isUnique) {
    code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const existingUser = await AppDataSource.getRepository(User).findOne({
      where: { referralCode: code },
    });
    if (!existingUser) isUnique = true;
  }

  return code;
}

async function createAdminUser(
  email: string,
  password: string,
  firstName: string = "Admin",
  lastName: string = "User"
) {
  try {
    // Initialize database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log("✅ Database connected");
    }

    const userRepository = AppDataSource.getRepository(User);
    const emailLower = email.toLowerCase().trim();

    // Check if user already exists
    let user = await userRepository.findOne({
      where: { email: emailLower },
    });

    if (user) {
      console.log(`ℹ️  User with email "${emailLower}" already exists.`);
      
      // Check if already admin
      if (user.role === UserRole.ADMIN) {
        console.log(`✅ User "${emailLower}" is already an admin.`);
        console.log(`   User ID: ${user.id}`);
        console.log(`   Name: ${user.name || user.firstName + " " + user.lastName}`);
        console.log(`   Role: ${user.role}`);
        
        // Update password if provided
        if (password) {
          const hashedPassword = await bcrypt.hash(password, 10);
          user.password = hashedPassword;
          await userRepository.save(user);
          console.log(`✅ Password updated successfully.`);
        }
        
        await AppDataSource.destroy();
        process.exit(0);
      }

      // Update existing user to admin
      console.log(`🔄 Updating existing user to admin...`);
      user.role = UserRole.ADMIN;
      
      // Update password if provided
      if (password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
      }
      
      // Update name if provided
      if (firstName && lastName) {
        user.firstName = firstName;
        user.lastName = lastName;
        user.name = `${firstName} ${lastName}`;
      }
      
      await userRepository.save(user);
      
      console.log(`✅ Successfully set user "${emailLower}" as admin!`);
      console.log(`   User ID: ${user.id}`);
      console.log(`   Name: ${user.name || user.firstName + " " + user.lastName}`);
      console.log(`   Role: ${user.role}`);
      if (password) {
        console.log(`   Password: Updated`);
      }
    } else {
      // Create new admin user
      console.log(`🆕 Creating new admin user...`);
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Generate unique referral code
      const referralCode = await generateUniqueReferralCode();
      
      // Create new user
      user = userRepository.create({
        email: emailLower,
        password: hashedPassword,
        firstName: firstName,
        lastName: lastName,
        name: `${firstName} ${lastName}`,
        provider: "email",
        referralCode: referralCode,
        points: 0,
        role: UserRole.ADMIN,
        status: "active",
      });
      
      await userRepository.save(user);
      
      console.log(`✅ Successfully created admin user!`);
      console.log(`   Email: ${user.email}`);
      console.log(`   User ID: ${user.id}`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Password: ${password} (hashed and stored)`);
    }

    console.log(`\n📝 Login Credentials:`);
    console.log(`   Email: ${emailLower}`);
    console.log(`   Password: ${password}`);
    console.log(`\n💡 You can now login with these credentials!`);

    // Close database connection
    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating admin user:", error);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(1);
  }
}

// Get arguments from command line
const email = process.argv[2];
const password = process.argv[3];
const firstName = process.argv[4] || "Admin";
const lastName = process.argv[5] || "User";

if (!email || !password) {
  console.error("❌ Please provide email and password.");
  console.log("\nUsage:");
  console.log("  npm run create-admin <email> <password> [firstName] [lastName]");
  console.log("  or");
  console.log("  ts-node scripts/create-admin.ts <email> <password> [firstName] [lastName]");
  console.log("\nExample:");
  console.log("  npm run create-admin admin@admin.com 123456");
  console.log("  npm run create-admin admin@admin.com 123456 John Doe");
  process.exit(1);
}

// Run the script
createAdminUser(email, password, firstName, lastName);



