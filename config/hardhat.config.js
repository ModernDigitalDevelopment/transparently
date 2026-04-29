
require("@nomicfoundation/hardhat-toolbox");
require("@openzeppelin/contracts");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.20",
  networks: {
    hardhat: {
      // Configuration for Hardhat Network
    },
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    // Add other networks like Polygon, Arbitrum here
    // polygonMumbai: {
    //   url: `https://polygon-mumbai.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`,
    //   accounts: [process.env.PRIVATE_KEY]
    // },
    // arbitrumGoerli: {
    //   url: `https://arbitrum-goerli.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`,
    //   accounts: [process.env.PRIVATE_KEY]
    // }
  },
  gasReporter: {
    enabled: (process.env.REPORT_GAS) ? true : false,
    currency: "USD",
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
};


