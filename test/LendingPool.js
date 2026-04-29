const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LendingPool", function () {
  let collateralToken, borrowToken, priceOracle, lendingPool;
  let owner, user, liquidator;

  beforeEach(async function () {
    [owner, user, liquidator] = await ethers.getSigners();

    // Deploy Mocks
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    collateralToken = await MockERC20.deploy("WETH", "WETH");
    borrowToken = await MockERC20.deploy("USDC", "USDC");

    const MockPriceOracle = await ethers.getContractFactory("MockPriceOracle");
    priceOracle = await MockPriceOracle.deploy();

    // Deploy LendingPool
    const LendingPool = await ethers.getContractFactory("LendingPool");
    lendingPool = await LendingPool.deploy(collateralToken.target, borrowToken.target, priceOracle.target);

    // Setup prices (WETH = 2000 USD, USDC = 1 USD)
    await priceOracle.setPrice(collateralToken.target, ethers.parseUnits("2000", 18));
    await priceOracle.setPrice(borrowToken.target, ethers.parseUnits("1", 18));

    // Mint tokens
    await collateralToken.mint(user.address, ethers.parseUnits("10", 18)); // 10 WETH
    await borrowToken.mint(owner.address, ethers.parseUnits("100000", 18)); // Pool Liquidity
    await borrowToken.mint(liquidator.address, ethers.parseUnits("10000", 18)); // Liquidator funds

    // Fund the lending pool with USDC
    await borrowToken.connect(owner).transfer(lendingPool.target, ethers.parseUnits("100000", 18));

    // Approvals
    await collateralToken.connect(user).approve(lendingPool.target, ethers.MaxUint256);
    await borrowToken.connect(user).approve(lendingPool.target, ethers.MaxUint256);
    await borrowToken.connect(liquidator).approve(lendingPool.target, ethers.MaxUint256);
  });

  it("Should allow user to deposit collateral", async function () {
    const depositAmount = ethers.parseUnits("1", 18);
    await lendingPool.connect(user).depositCollateral(depositAmount);

    const accountInfo = await lendingPool.getAccountInfo(user.address);
    expect(accountInfo.collateral).to.equal(depositAmount);
  });

  it("Should allow user to borrow if health factor is good", async function () {
    // Deposit 1 WETH (value $2000)
    await lendingPool.connect(user).depositCollateral(ethers.parseUnits("1", 18));
    
    // Borrow 1000 USDC (value $1000). Max borrow is 80% = $1600.
    const borrowAmount = ethers.parseUnits("1000", 18);
    await lendingPool.connect(user).borrow(borrowAmount);

    const accountInfo = await lendingPool.getAccountInfo(user.address);
    expect(accountInfo.debt).to.equal(borrowAmount);
  });

  it("Should revert borrow if health factor drops below 1", async function () {
    await lendingPool.connect(user).depositCollateral(ethers.parseUnits("1", 18)); // $2000
    
    // Try to borrow 1700 USDC (value $1700). Max is $1600.
    const borrowAmount = ethers.parseUnits("1700", 18);
    await expect(lendingPool.connect(user).borrow(borrowAmount)).to.be.revertedWith("Insufficient collateral for borrow");
  });

  it("Should allow liquidation if health factor < 1", async function () {
    await lendingPool.connect(user).depositCollateral(ethers.parseUnits("1", 18)); // $2000
    await lendingPool.connect(user).borrow(ethers.parseUnits("1500", 18)); // Borrow $1500
    
    // Price crashes: WETH = 1800 USD. Max borrow = 1800 * 0.8 = 1440 USD.
    // User debt is 1500 USD, so they are liquidatable.
    await priceOracle.setPrice(collateralToken.target, ethers.parseUnits("1800", 18));

    // Liquidator covers 1000 USDC debt
    const debtToCover = ethers.parseUnits("1000", 18);
    await lendingPool.connect(liquidator).liquidate(user.address, debtToCover);

    const accountInfo = await lendingPool.getAccountInfo(user.address);
    expect(accountInfo.debt).to.equal(ethers.parseUnits("500", 18));
  });
});
