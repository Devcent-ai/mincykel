import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMissingFields1762385507894 implements MigrationInterface {
    name = 'AddMissingFields1762385507894'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Check if personalNumber exists before adding
        const userTable = await queryRunner.getTable("user");
        const userHasPersonalNumber = userTable?.findColumnByName("personalNumber");
        
        if (!userHasPersonalNumber) {
            await queryRunner.query(`ALTER TABLE "user" ADD "personalNumber" character varying`);
        }
        
        // Check bike table columns
        const bikeTable = await queryRunner.getTable("bike");
        
        if (!bikeTable?.findColumnByName("colour")) {
            await queryRunner.query(`ALTER TABLE "bike" ADD "colour" character varying(50)`);
        }
        
        if (!bikeTable?.findColumnByName("serialNumber")) {
            await queryRunner.query(`ALTER TABLE "bike" ADD "serialNumber" character varying(100)`);
        }
        
        if (!bikeTable?.findColumnByName("purchaseValue")) {
            await queryRunner.query(`ALTER TABLE "bike" ADD "purchaseValue" numeric(10,2)`);
        }
        
        if (!bikeTable?.findColumnByName("purchaseReceiptNumber")) {
            await queryRunner.query(`ALTER TABLE "bike" ADD "purchaseReceiptNumber" character varying(100)`);
        }
        
        if (!bikeTable?.findColumnByName("purchaseReceipt")) {
            await queryRunner.query(`ALTER TABLE "bike" ADD "purchaseReceipt" character varying(500)`);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove fields from bike table
        const bikeTable = await queryRunner.getTable("bike");
        
        if (bikeTable?.findColumnByName("purchaseReceipt")) {
            await queryRunner.query(`ALTER TABLE "bike" DROP COLUMN "purchaseReceipt"`);
        }
        if (bikeTable?.findColumnByName("purchaseReceiptNumber")) {
            await queryRunner.query(`ALTER TABLE "bike" DROP COLUMN "purchaseReceiptNumber"`);
        }
        if (bikeTable?.findColumnByName("purchaseValue")) {
            await queryRunner.query(`ALTER TABLE "bike" DROP COLUMN "purchaseValue"`);
        }
        if (bikeTable?.findColumnByName("serialNumber")) {
            await queryRunner.query(`ALTER TABLE "bike" DROP COLUMN "serialNumber"`);
        }
        if (bikeTable?.findColumnByName("colour")) {
            await queryRunner.query(`ALTER TABLE "bike" DROP COLUMN "colour"`);
        }
        
        // Remove personalNumber from user table
        const userTable = await queryRunner.getTable("user");
        if (userTable?.findColumnByName("personalNumber")) {
            await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "personalNumber"`);
        }
    }
}

