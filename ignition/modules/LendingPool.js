const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("LendingPoolModule", (m) => {
  // First deploy MockERC20 tokens
  const weth = m.contract("MockERC20", ["WETH", "WETH"]);
  const usdc = m.contract("MockERC20", ["USDC", "USDC"]);

  // Deploy Mock Price Oracle
  const oracle = m.contract("MockPriceOracle");

  // Deploy LendingPool
  const lendingPool = m.contract("LendingPool", [weth, usdc, oracle]);

  return { lendingPool, weth, usdc, oracle };
});
