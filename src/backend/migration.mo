import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Time "mo:core/Time";

module {
  type OldHospital = {
    id : Nat;
    name : Text;
    location : Text;
  };

  type OldRecipient = {
    id : Nat;
    name : Text;
    phoneNumber : Text;
    hospitalId : Nat;
  };

  type OldDonation = {
    id : Nat;
    foodItem : Text;
    quantity : Text;
    donorName : Text;
    hospitalId : Nat;
    recipientId : Nat;
    date : Text;
    timestamp : Time.Time;
  };

  type OldActor = {
    hospitals : Map.Map<Nat, OldHospital>;
    recipients : Map.Map<Nat, OldRecipient>;
    donations : Map.Map<Nat, OldDonation>;
    donationCount : Nat;
  };

  // New types
  type NewHospital = {
    id : Nat;
    name : Text;
    location : Text;
  };

  type NewRecipient = {
    id : Nat;
    phoneNumber : Text;
    hospitalId : Nat;
  };

  type NewDonation = {
    id : Nat;
    foodItem : Text;
    quantity : Text;
    donorName : Text;
    hospitalId : Nat;
    recipientId : Nat;
    date : Text;
    timestamp : Time.Time;
  };

  // New actor type
  type NewActor = {
    hospitals : Map.Map<Nat, NewHospital>;
    recipients : Map.Map<Nat, NewRecipient>;
    donations : Map.Map<Nat, NewDonation>;
  };

  public func run(old : OldActor) : NewActor {
    let newRecipients = old.recipients.map<Nat, OldRecipient, NewRecipient>(
      func(_id, oldRecipient) {
        {
          id = oldRecipient.id;
          phoneNumber = oldRecipient.phoneNumber;
          hospitalId = oldRecipient.hospitalId;
        };
      }
    );
    {
      old with
      recipients = newRecipients;
      donationCount = null;
    };
  };
};
