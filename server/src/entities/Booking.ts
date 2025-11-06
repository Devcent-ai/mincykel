// entities/Booking.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "./User";
import { Bike } from "./Bike";

export enum BookingStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  ACTIVE = "active",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
  EXPIRED = "expired",
}

export enum PaymentStatus {
  PENDING = "pending",
  PAID = "paid",
  FAILED = "failed",
  REFUNDED = "refunded",
  EXPIRED = "expired",
}

@Entity()
export class Booking {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User)
  user: User;

  @Column()
  userId: number;

  @ManyToOne(() => Bike)
  @JoinColumn({ name: "bikeId" })
  bike: Bike;

  @Column()
  bikeId: number;

  @Column("timestamp")
  startTime: Date;

  @Column("timestamp")
  endTime: Date;

  @Column("decimal", { precision: 10, scale: 2 })
  totalAmount: number;

  // days
  @Column("decimal", { precision: 10, scale: 2, nullable: true })
  days: number;

  //pickup time
  @Column("varchar", { nullable: true })
  pickupTime: string;

  //return time
  @Column("varchar", { nullable: true })
  returnTime: string;

  //  discount
  @Column("decimal", { precision: 10, scale: 2 })
  discountAmount: number;

  @Column({ type: "enum", enum: BookingStatus, default: BookingStatus.PENDING })
  status: BookingStatus;

  @Column({ type: "enum", enum: PaymentStatus, default: PaymentStatus.PENDING })
  paymentStatus: PaymentStatus;

  // stripe payment
  @Column({ nullable: true })
  stripePaymentId: string;

  @Column("timestamp", { nullable: true })
  expiresAt: Date;

  // Lessee additional information
  @Column({ type: "text", nullable: true })
  intendedUse: string; // Description of how, where and what the bike will be used for

  // Agreement and signature
  @Column({ type: "boolean", default: false })
  termsAgreed: boolean; // User agreed to terms and conditions

  @Column({ type: "timestamp", nullable: true })
  termsAgreedAt: Date; // When user agreed to terms

  @Column({ type: "text", nullable: true })
  lesseeSignature: string; // Base64 encoded signature or signature data

  @Column({ type: "text", nullable: true })
  lessorSignature: string; // Base64 encoded signature or signature data

  // Inspection checklist (stored as JSON)
  @Column({ type: "jsonb", nullable: true })
  inspectionChecklistBefore: any; // Inspection checklist before rental

  @Column({ type: "jsonb", nullable: true })
  inspectionChecklistAfter: any; // Inspection checklist after return

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
