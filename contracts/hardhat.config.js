const { HardhatUserConfig } = require("hardhat/config");
require("@nomicfoundation/hardhat-toolbox");

const config = {
  paths: {
    sources: "./src",
  },
  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 1_000_000 } }
  },
  networks: {
    hardhat: {
      forking: {
        url: process.env.RPC_URL || "",
        blockNumber: Number(process.env.BLOCK_NUMBER) || undefined,
      },
    },
  },
};

module.exports = config;

