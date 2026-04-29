const hre = require("hardhat");

async function main() {
  const WETH = await hre.ethers.getContractFactory("MockERC20");
  const weth = await WETH.deploy("WETH", "WETH");
  await weth.waitForDeployment();

  const USDC = await hre.ethers.getContractFactory("MockERC20");
  const usdc = await USDC.deploy("USDC", "USDC");
  await usdc.waitForDeployment();

  const Oracle = await hre.ethers.getContractFactory("MockPriceOracle");
  const oracle = await Oracle.deploy();
  await oracle.waitForDeployment();

  const LendingPool = await hre.ethers.getContractFactory("LendingPool");
  const lendingPool = await LendingPool.deploy(weth.target, usdc.target, oracle.target);
  await lendingPool.waitForDeployment();

  console.log("LENDING_POOL_ADDRESS=" + lendingPool.target);
  console.log("WETH_ADDRESS=" + weth.target);
  console.log("USDC_ADDRESS=" + usdc.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
