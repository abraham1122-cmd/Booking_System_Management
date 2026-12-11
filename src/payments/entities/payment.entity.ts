


export enum PaymentMethod {
  CASH = 'Cash',
  TELEBIRR = 'TeleBirr',
  BANK_TRANSFER = 'Bank Transfer',
}

export enum PaymentStatus {
  PENDING = 'Pending',
  PAID = 'Paid',
  FAILED = 'Failed',
  REFUNDED = 'Refunded',
}

export class Payment {
  id!: number;
  bookingId!: number;  // post man 1
  renterId!: number;
  amount!: number;
  method!: PaymentMethod; // post man 2
  status!: PaymentStatus;
  transactionReference?: string; // post man 3
  createdAt!: string;
}
