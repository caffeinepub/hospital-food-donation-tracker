import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Donation {
    id: bigint;
    date: string;
    donorName: string;
    hospitalId: bigint;
    timestamp: Time;
    quantity: string;
    recipientId: bigint;
    foodItem: string;
}
export type Time = bigint;
export interface Recipient {
    id: bigint;
    hospitalId: bigint;
    phoneNumber: string;
}
export interface UserProfile {
    name: string;
}
export interface Hospital {
    id: bigint;
    name: string;
    location: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createHospital(name: string, location: string): Promise<Hospital>;
    createRecipient(phoneNumber: string, hospitalId: bigint): Promise<Recipient>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDonation(id: bigint): Promise<Donation>;
    getHospital(id: bigint): Promise<Hospital>;
    getRecipient(id: bigint): Promise<Recipient>;
    getTotalDonations(): Promise<bigint>;
    getTotalHospitals(): Promise<bigint>;
    getTotalRecipients(): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initSeedData(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    listDonations(): Promise<Array<Donation>>;
    listDonationsByDate(date: string): Promise<Array<Donation>>;
    listDonationsByDateHospital(date: string, hospitalId: bigint): Promise<Array<Donation>>;
    listDonationsByHospital(hospitalId: bigint): Promise<Array<Donation>>;
    listHospitals(): Promise<Array<Hospital>>;
    listRecipients(): Promise<Array<Recipient>>;
    listRecipientsByHospital(hospitalId: bigint): Promise<Array<Recipient>>;
    logDonation(foodItem: string, quantity: string, donorName: string, hospitalId: bigint, recipientId: bigint, date: string): Promise<Donation>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
