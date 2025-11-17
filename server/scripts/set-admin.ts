import { AppDataSource } from "../src/data-source";
import { User, UserRole } from "../src/entities/User";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

/**
 * Script to set a user as admin by email
 * Usage: npm run set-admin <email>
 * Or: ts-node scripts/set-admin.ts <email>
 */
async function setAdminRole(email: string) {
  try {
    // Initialize database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log("✅ Database connected");
    }

    // Find user by email
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      console.error(`❌ User with email "${email}" not found.`);
      console.log("\n💡 Tip: Make sure the user has registered first.");
      process.exit(1);
    }

    // Check if already admin
    if (user.role === UserRole.ADMIN) {
      console.log(`✅ User "${user.email}" is already an admin.`);
      await AppDataSource.destroy();
      process.exit(0);
    }

    // Update role to admin
    user.role = UserRole.ADMIN;
    await userRepository.save(user);

    console.log(`✅ Successfully set user "${user.email}" as admin!`);
    console.log(`   User ID: ${user.id}`);
    console.log(`   Name: ${user.name || user.firstName + " " + user.lastName}`);
    console.log(`   Role: ${user.role}`);

    // Close database connection
    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error setting admin role:", error);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(1);
  }
}

// Get email from command line arguments
const email = process.argv[2];

if (!email) {
  console.error("❌ Please provide an email address.");
  console.log("\nUsage:");
  console.log("  npm run set-admin <email>");
  console.log("  or");
  console.log("  ts-node scripts/set-admin.ts <email>");
  console.log("\nExample:");
  console.log("  npm run set-admin admin@example.com");
  process.exit(1);
}

// Run the script
setAdminRole(email);



