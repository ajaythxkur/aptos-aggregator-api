import { db } from "../database/sequelize";
import { DataTypes, Model, Optional } from "sequelize";
import { Chain } from "../types/AggregatorTypes";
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
    chain: Chain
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
            type: DataTypes.STRING,
            // unique: {
            //     name: "unique_coinAddress",
            //     msg: "Coin address must be unique if provided",
            // }
        },
        faAddress: {
            type: DataTypes.STRING,
            // unique: {
            //     name: "unique_faAddress",
            //     msg: "FA address must be unique if provided",
            // }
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
        },
        chain: {
            type: DataTypes.STRING,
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