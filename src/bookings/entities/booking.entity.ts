

export const enum Status {

    PENDING = "Pending",
    UNDERREVIEW = "UnderReview",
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
    renterId!: number;
    pickUpDate!: number;
    returnDate!: number;
//    status!: BookingsStatus;



}