import mongoose, {Schema, Schemac, Types} from "mongoose";
const subscriptionschema = new Schema({
    subscriber:{
        Type: Schema.Types.ObjectId,
        ref: "User"
    },
    channel:{
        type: Schema.Types.ObjectId,
        ref: "User"
    }
},{timestamps:true})





export const subscription  = mongoose.model("subscription",subscriptionschema)