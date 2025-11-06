import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLeaseAgreementFields1762386693450 implements MigrationInterface {
    name = 'AddLeaseAgreementFields1762386693450'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add fields to user table
        const userTable = await queryRunner.getTable("user");
        
        if (!userTable?.findColumnByName("governmentId")) {
            await queryRunner.query(`ALTER TABLE "user" ADD "governmentId" character varying`);
        }
        if (!userTable?.findColumnByName("emergencyContactName")) {
            await queryRunner.query(`ALTER TABLE "user" ADD "emergencyContactName" character varying`);
        }
        if (!userTable?.findColumnByName("emergencyContactPhone")) {
            await queryRunner.query(`ALTER TABLE "user" ADD "emergencyContactPhone" character varying`);
        }
        if (!userTable?.findColumnByName("emergencyContactEmail")) {
            await queryRunner.query(`ALTER TABLE "user" ADD "emergencyContactEmail" character varying`);
        }
        if (!userTable?.findColumnByName("emergencyContactRelation")) {
            await queryRunner.query(`ALTER TABLE "user" ADD "emergencyContactRelation" character varying`);
        }
        
        // Add parkingType to bike table
        const bikeTable = await queryRunner.getTable("bike");
        if (!bikeTable?.findColumnByName("parkingType")) {
            await queryRunner.query(`ALTER TABLE "bike" ADD "parkingType" character varying(50)`);
        }
        
        // Add fields to booking table
        const bookingTable = await queryRunner.getTable("booking");
        
        if (!bookingTable?.findColumnByName("intendedUse")) {
            await queryRunner.query(`ALTER TABLE "booking" ADD "intendedUse" text`);
        }
        if (!bookingTable?.findColumnByName("termsAgreed")) {
            await queryRunner.query(`ALTER TABLE "booking" ADD "termsAgreed" boolean NOT NULL DEFAULT false`);
        }
        if (!bookingTable?.findColumnByName("termsAgreedAt")) {
            await queryRunner.query(`ALTER TABLE "booking" ADD "termsAgreedAt" TIMESTAMP`);
        }
        if (!bookingTable?.findColumnByName("lesseeSignature")) {
            await queryRunner.query(`ALTER TABLE "booking" ADD "lesseeSignature" text`);
        }
        if (!bookingTable?.findColumnByName("lessorSignature")) {
            await queryRunner.query(`ALTER TABLE "booking" ADD "lessorSignature" text`);
        }
        if (!bookingTable?.findColumnByName("inspectionChecklistBefore")) {
            await queryRunner.query(`ALTER TABLE "booking" ADD "inspectionChecklistBefore" jsonb`);
        }
        if (!bookingTable?.findColumnByName("inspectionChecklistAfter")) {
            await queryRunner.query(`ALTER TABLE "booking" ADD "inspectionChecklistAfter" jsonb`);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove fields from booking table
        const bookingTable = await queryRunner.getTable("booking");
        
        if (bookingTable?.findColumnByName("inspectionChecklistAfter")) {
            await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "inspectionChecklistAfter"`);
        }
        if (bookingTable?.findColumnByName("inspectionChecklistBefore")) {
            await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "inspectionChecklistBefore"`);
        }
        if (bookingTable?.findColumnByName("lessorSignature")) {
            await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "lessorSignature"`);
        }
        if (bookingTable?.findColumnByName("lesseeSignature")) {
            await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "lesseeSignature"`);
        }
        if (bookingTable?.findColumnByName("termsAgreedAt")) {
            await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "termsAgreedAt"`);
        }
        if (bookingTable?.findColumnByName("termsAgreed")) {
            await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "termsAgreed"`);
        }
        if (bookingTable?.findColumnByName("intendedUse")) {
            await queryRunner.query(`ALTER TABLE "booking" DROP COLUMN "intendedUse"`);
        }
        
        // Remove parkingType from bike table
        const bikeTable = await queryRunner.getTable("bike");
        if (bikeTable?.findColumnByName("parkingType")) {
            await queryRunner.query(`ALTER TABLE "bike" DROP COLUMN "parkingType"`);
        }
        
        // Remove fields from user table
        const userTable = await queryRunner.getTable("user");
        
        if (userTable?.findColumnByName("emergencyContactRelation")) {
            await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "emergencyContactRelation"`);
        }
        if (userTable?.findColumnByName("emergencyContactEmail")) {
            await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "emergencyContactEmail"`);
        }
        if (userTable?.findColumnByName("emergencyContactPhone")) {
            await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "emergencyContactPhone"`);
        }
        if (userTable?.findColumnByName("emergencyContactName")) {
            await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "emergencyContactName"`);
        }
        if (userTable?.findColumnByName("governmentId")) {
            await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "governmentId"`);
        }
    }
}

