

export const enum BookingStatus {

    PENDING = "Pending",
    UNDER_REVIEW = "Under Review",
    CONFIRMED = "Confirmed",
    COMPLETED = "Completed",
    REJECTED = "Rejected",
    CANCELLED = "Canceled",
    APPROVED = "Aproved",
    ACCEPTED = "Accepted"

}

export class Booking {

    id!: number;
    vehicleId!: number;
    // renterId!: number;
    renterId!: number;
    pickupDate!: string;
    returnDate!: string;
   status!: BookingStatus;



}