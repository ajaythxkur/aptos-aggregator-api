import { db } from "../config/database";
import { DataTypes, Model, Optional } from "sequelize";

interface TokenAttributes {
    id: number
    name: string
    logo: string | null
    symbol: string
    fa_address: string | null
    address: string | null
    decimals: number
}

interface TokenCreationAttributes extends Optional<TokenAttributes, "id"> { }


interface TokenInstance
    extends Model<TokenAttributes, TokenCreationAttributes>,
    TokenAttributes {
    createdAt?: Date;
    updatedAt?: Date;
}

export const Token = db.define<TokenInstance>(
    'Token',
    {
        id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: DataTypes.INTEGER,
            unique: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        logo: {
            type: DataTypes.STRING,
        },
        symbol: {
            type: DataTypes.STRING,
            allowNull: false
        },
        address: {
            type: DataTypes.STRING,
        },
        decimals: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        fa_address: {
            type: DataTypes.STRING
        }
    },
    {
        timestamps: true,
        tableName: "Token"
    },
);
async function syncModel() {
    await Token.sync();
}
syncModel()