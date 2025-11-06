import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPricingFields1762386260327 implements MigrationInterface {
    name = 'AddPricingFields1762386260327'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Check if enum exists
        const enumExists = await queryRunner.query(`
            SELECT EXISTS (
                SELECT 1 FROM pg_type WHERE typname = 'bike_condition_enum'
            )
        `);
        
        if (!enumExists[0].exists) {
            await queryRunner.query(`CREATE TYPE "public"."bike_condition_enum" AS ENUM('excellent', 'good', 'needs_service')`);
        }
        
        // Add condition field
        const bikeTable = await queryRunner.getTable("bike");
        if (!bikeTable?.findColumnByName("condition")) {
            await queryRunner.query(`ALTER TABLE "bike" ADD "condition" "public"."bike_condition_enum"`);
        }
        
        // Add purchaseDate field
        if (!bikeTable?.findColumnByName("purchaseDate")) {
            await queryRunner.query(`ALTER TABLE "bike" ADD "purchaseDate" date`);
        }
        
        // Add hourlyRate field
        if (!bikeTable?.findColumnByName("hourlyRate")) {
            await queryRunner.query(`ALTER TABLE "bike" ADD "hourlyRate" numeric(10,2)`);
        }
        
        // Calculate hourlyRate for existing bikes (Daily Rate ÷ 6)
        await queryRunner.query(`UPDATE "bike" SET "hourlyRate" = ROUND(("dailyRate" / 6)::numeric, 2) WHERE "dailyRate" IS NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove fields
        const bikeTable = await queryRunner.getTable("bike");
        
        if (bikeTable?.findColumnByName("hourlyRate")) {
            await queryRunner.query(`ALTER TABLE "bike" DROP COLUMN "hourlyRate"`);
        }
        
        if (bikeTable?.findColumnByName("purchaseDate")) {
            await queryRunner.query(`ALTER TABLE "bike" DROP COLUMN "purchaseDate"`);
        }
        
        if (bikeTable?.findColumnByName("condition")) {
            await queryRunner.query(`ALTER TABLE "bike" DROP COLUMN "condition"`);
        }
        
        // Drop enum
        await queryRunner.query(`DROP TYPE "public"."bike_condition_enum"`);
    }
}

