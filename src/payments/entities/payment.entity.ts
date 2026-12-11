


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
  bookingId!: number;
  renterId!: number;
  amount!: number;
  method!: PaymentMethod;
  status!: PaymentStatus;
  transactionReference?: string;
  createdAt!: string;
}
