import { db } from "../config/database";
import { DataTypes, Model, Optional } from "sequelize";
type Tags = "native" | "verified" | "banned" | "community_verified";
export interface TokenListAttributes {
    id: number;
    coinAddress: string | null;
    faAddress: string | null;
    name: string;
    symbol: string;
    decimals: number;
    logoUrl: string | null;
    websiteUrl: string | null;
    tags: Array<Tags>,
}

interface TokenListCreationAttributes extends Optional<TokenListAttributes, "id"> { }

interface TokenListInstance
    extends Model<TokenListAttributes, TokenListCreationAttributes>,
    TokenListAttributes {
    createdAt?: Date;
    updatedAt?: Date;
}

export const TokenList = db.define<TokenListInstance>(
    'TokenList',
    {
        id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: DataTypes.INTEGER,
            unique: true,
        },
        coinAddress: {
            type: DataTypes.STRING
        },
        faAddress: {
            type: DataTypes.STRING
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        symbol: {
            type: DataTypes.STRING,
            allowNull: false
        },
        decimals: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        logoUrl: {
            type: DataTypes.STRING,
        },
        websiteUrl: {
            type: DataTypes.STRING,
        },
        tags: {
            type: DataTypes.ARRAY(DataTypes.STRING),
            allowNull: false
        }
    },
    {
        timestamps: true,
        tableName: "TokenList"
    },
);
async function syncModel() {
    await TokenList.sync();
}
syncModel()