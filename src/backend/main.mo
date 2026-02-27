import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Migration "migration";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Types for Hospital, Recipient, Donation
  type Hospital = {
    id : Nat;
    name : Text;
    location : Text;
  };

  type Recipient = {
    id : Nat;
    phoneNumber : Text;
    hospitalId : Nat;
  };

  type Donation = {
    id : Nat;
    foodItem : Text;
    quantity : Text;
    donorName : Text;
    hospitalId : Nat;
    recipientId : Nat;
    date : Text;
    timestamp : Time.Time;
  };

  // AutoId helper
  type AutoId = { next : Nat; current : Nat };
  module AutoId {
    public func new() : AutoId = { next = 1; current = 0 };
    public func increment(autoId : AutoId) : AutoId {
      { next = autoId.next + 1 : Nat; current = autoId.next };
    };
  };

  // Persistent state
  let hospitals = Map.empty<Nat, Hospital>();
  let recipients = Map.empty<Nat, Recipient>();
  let donations = Map.empty<Nat, Donation>();

  var hospitalId : AutoId = AutoId.new();
  var recipientId : AutoId = AutoId.new();
  var donationId : AutoId = AutoId.new();

  module Hospital {
    public func compare(h1 : Hospital, h2 : Hospital) : Order.Order {
      Nat.compare(h1.id, h2.id);
    };
  };

  module Recipient {
    public func compare(r1 : Recipient, r2 : Recipient) : Order.Order {
      Nat.compare(r1.id, r2.id);
    };
  };

  module Donation {
    public func compare(d1 : Donation, d2 : Donation) : Order.Order {
      Nat.compare(d1.id, d2.id);
    };
  };

  public shared ({ caller }) func initSeedData() : async () {
    if (hospitals.size() != 0) { return };
    if (not AccessControl.isAdmin(accessControlState, caller)) { Runtime.trap("Unauthorized: Only admin can add seed data") };

    let seedHospitals = [
      { id = 1; name = "Central Hospital"; location = "Midtown" },
      { id = 2; name = "St. Mary's"; location = "Northside" },
      { id = 3; name = "Green Valley Health"; location = "West End" },
    ];

    let seedRecipients = [
      { id = 1; phoneNumber = "555-0101"; hospitalId = 1 },
      { id = 2; phoneNumber = "555-0102"; hospitalId = 2 },
      { id = 3; phoneNumber = "555-0103"; hospitalId = 1 },
      { id = 4; phoneNumber = "555-0104"; hospitalId = 3 },
    ];

    for (h in seedHospitals.values()) {
      hospitals.add(h.id, h);
    };
    for (r in seedRecipients.values()) {
      recipients.add(r.id, r);
    };
    hospitalId := { next = 4; current = 0 };
    recipientId := { next = 5; current = 0 };
  };

  // Hospital Management
  public shared ({ caller }) func createHospital(name : Text, location : Text) : async Hospital {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can create hospitals");
    };
    hospitalId := AutoId.increment(hospitalId);
    let hospital : Hospital = {
      id = hospitalId.current;
      name;
      location;
    };
    hospitals.add(hospitalId.current, hospital);
    hospital;
  };

  public query ({ caller }) func getHospital(id : Nat) : async Hospital {
    switch (hospitals.get(id)) {
      case (null) { Runtime.trap("Hospital not found") };
      case (?h) { h };
    };
  };

  public query ({ caller }) func listHospitals() : async [Hospital] {
    hospitals.values().toArray().sort();
  };

  // Recipient Management
  public shared ({ caller }) func createRecipient(phoneNumber : Text, hospitalId : Nat) : async Recipient {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can create recipients");
    };
    switch (hospitals.get(hospitalId)) {
      case (null) { Runtime.trap("Hospital not found") };
      case (?_) {
        recipientId := AutoId.increment(recipientId);
        let recipient : Recipient = {
          id = recipientId.current;
          phoneNumber;
          hospitalId;
        };
        recipients.add(recipientId.current, recipient);
        recipient;
      };
    };
  };

  public query ({ caller }) func getRecipient(id : Nat) : async Recipient {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can access recipient details");
    };
    switch (recipients.get(id)) {
      case (null) { Runtime.trap("Recipient not found") };
      case (?r) { r };
    };
  };

  public query ({ caller }) func listRecipients() : async [Recipient] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can list recipients");
    };
    recipients.values().toArray().sort();
  };

  public query ({ caller }) func listRecipientsByHospital(hospitalId : Nat) : async [Recipient] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can list recipients by hospital");
    };
    recipients.values().toArray().filter(func(r) { r.hospitalId == hospitalId });
  };

  // Donation Management
  public shared ({ caller }) func logDonation(
    foodItem : Text,
    quantity : Text,
    donorName : Text,
    hospitalId : Nat,
    recipientId : Nat,
    date : Text,
  ) : async Donation {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can log donations");
    };
    switch (hospitals.get(hospitalId), recipients.get(recipientId)) {
      case (null, _) { Runtime.trap("Hospital not found") };
      case (_, null) { Runtime.trap("Recipient not found") };
      case (?_, ?_) {
        donationId := AutoId.increment(donationId);
        let donation : Donation = {
          id = donationId.current;
          foodItem;
          quantity;
          donorName;
          hospitalId;
          recipientId;
          date;
          timestamp = Time.now();
        };
        donations.add(donationId.current, donation);
        donation;
      };
    };
  };

  public query ({ caller }) func getDonation(id : Nat) : async Donation {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can access donation details");
    };
    switch (donations.get(id)) {
      case (null) { Runtime.trap("Donation not found") };
      case (?d) { d };
    };
  };

  public query ({ caller }) func listDonations() : async [Donation] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can list donations");
    };
    donations.values().toArray().sort();
  };

  // Donation Reports & Stats
  public query ({ caller }) func listDonationsByDate(date : Text) : async [Donation] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can access donations by date");
    };
    donations.values().toArray().filter(func(d) { d.date == date });
  };

  public query ({ caller }) func listDonationsByHospital(hospitalId : Nat) : async [Donation] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can list hospital donations");
    };
    donations.values().toArray().filter(func(d) { d.hospitalId == hospitalId });
  };

  public query ({ caller }) func listDonationsByDateHospital(date : Text, hospitalId : Nat) : async [Donation] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can list hospital donations");
    };
    donations.values().toArray().filter(
      func(d) { d.date == date and d.hospitalId == hospitalId }
    );
  };

  // Stats - Public access (no authorization required)
  public query ({ caller }) func getTotalDonations() : async Nat {
    donations.size();
  };

  public query ({ caller }) func getTotalHospitals() : async Nat {
    hospitals.size();
  };

  public query ({ caller }) func getTotalRecipients() : async Nat {
    recipients.size();
  };
};
