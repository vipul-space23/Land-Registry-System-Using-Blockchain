require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.24",
  networks: {
    ganache: {
      url: "http://127.0.0.1:7545",
      accounts: {
        mnemonic:
          "advice despair question tired toy trend below pull drama ice path modify",
        count: 10,
      },
    },
  },
};
