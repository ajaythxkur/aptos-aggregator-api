// import { db } from "../config/database";
// import { DataTypes, Model, Optional } from "sequelize";

// interface TokenAttributes {
//     id: number
//     name: string
//     logo: string
//     symbol: string
//     fa_metadata: string | null
//     coin_type: string
//     is_verified: boolean
//     is_blocked: boolean 
// }

// interface AccountCreationAttributes extends Optional<AccountAttributes, "id"> { }


// interface AccountInstance
//     extends Model<AccountAttributes, AccountCreationAttributes>,
//     AccountAttributes {
//     createdAt?: Date;
//     updatedAt?: Date;
// }

// export const Account = db.define<AccountInstance>(
//     'Account',
//     {
//         id: {
//             allowNull: false,
//             autoIncrement: true,
//             primaryKey: true,
//             type: DataTypes.INTEGER,
//             unique: true,
//         },
//         address: {
//             type: DataTypes.STRING,
//             allowNull: false,
//             unique: true
//         },
//         name: {
//             type: DataTypes.STRING,
//         },
//         image: {
//             type: DataTypes.STRING,
//         },
//         description: {
//             type: DataTypes.STRING,
//         },
//     },
//     {
//         timestamps: true,
//         tableName: "Account"
//     },
// );
// async function syncModel() {
//     await Account.sync();
// }
// syncModel()