const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TransparentlyCore", function () {
  let TRANSToken, VERIFYToken, IMPACTToken, TransparentlyCore;
  let transToken, verifyToken, impactToken, transparentlyCore;
  let owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    TRANSToken = await ethers.getContractFactory("TRANSToken");
    VERIFYToken = await ethers.getContractFactory("VERIFYToken");
    IMPACTToken = await ethers.getContractFactory("IMPACTToken");
    TransparentlyCore = await ethers.getContractFactory("TransparentlyCore");

    transToken = await TRANSToken.deploy(owner.address);
    verifyToken = await VERIFYToken.deploy(owner.address);
    impactToken = await IMPACTToken.deploy(owner.address);
    transparentlyCore = await TransparentlyCore.deploy(owner.address);

    // Set the token addresses in the core contract if they were not set in the constructor
    // This part is commented out because the constructor now deploys them directly.
    // await transparentlyCore.setTRANSTokenAddress(transToken.address);
    // await transparentlyCore.setVERIFYTokenAddress(verifyToken.address);
    // await transparentlyCore.setIMPACTTokenAddress(impactToken.address);
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await transparentlyCore.owner()).to.equal(owner.address);
    });

    it("Should deploy all tokens", async function () {
      expect(await transparentlyCore.transToken()).to.not.be.null;
      expect(await transparentlyCore.verifyToken()).to.not.be.null;
      expect(await transparentlyCore.impactToken()).to.not.be.null;
    });
  });

  describe("Organization Management", function () {
    it("Should register an organization", async function () {
      await expect(transparentlyCore.registerOrganization(addr1.address, "Org1"))
        .to.emit(transparentlyCore, "OrganizationRegistered")
        .withArgs(addr1.address, "Org1");

      const org = await transparentlyCore.organizations(addr1.address);
      expect(org.name).to.equal("Org1");
      expect(org.exists).to.be.true;
      expect(await transparentlyCore.getOrganizationCount()).to.equal(1);
    });

    it("Should not register an already registered organization", async function () {
      await transparentlyCore.registerOrganization(addr1.address, "Org1");
      await expect(transparentlyCore.registerOrganization(addr1.address, "Org1"))
        .to.be.revertedWith("Organization already registered");
    });

    it("Should update transparency score and tier", async function () {
      await transparentlyCore.registerOrganization(addr1.address, "Org1");
      await expect(transparentlyCore.updateTransparencyScore(addr1.address, 75))
        .to.emit(transparentlyCore, "TransparencyScoreUpdated")
        .withArgs(addr1.address, 75, 3); // Tier 3 for score 75 (Gold)

      const org = await transparentlyCore.organizations(addr1.address);
      expect(org.transparencyScore).to.equal(75);
      expect(org.tier).to.equal(3);
    });

    it("Should calculate correct tiers", async function () {
      // Test different score ranges
      await transparentlyCore.registerOrganization(addr1.address, "Org1");
      await transparentlyCore.updateTransparencyScore(addr1.address, 35); // Bronze
      expect((await transparentlyCore.organizations(addr1.address)).tier).to.equal(1);

      await transparentlyCore.updateTransparencyScore(addr1.address, 55); // Silver
      expect((await transparentlyCore.organizations(addr1.address)).tier).to.equal(2);

      await transparentlyCore.updateTransparencyScore(addr1.address, 75); // Gold
      expect((await transparentlyCore.organizations(addr1.address)).tier).to.equal(3);

      await transparentlyCore.updateTransparencyScore(addr1.address, 95); // Platinum
      expect((await transparentlyCore.organizations(addr1.address)).tier).to.equal(4);

      await transparentlyCore.updateTransparencyScore(addr1.address, 20); // Unranked
      expect((await transparentlyCore.organizations(addr1.address)).tier).to.equal(0);
    });
  });

  describe("Token Distribution", function () {
    it("Should distribute tokens to recipient", async function () {
      const transAmount = ethers.parseEther("100");
      const verifyAmount = ethers.parseEther("50");
      const impactAmount = ethers.parseEther("20");

      await expect(transparentlyCore.distributeTokens(addr1.address, transAmount, verifyAmount, impactAmount))
        .to.emit(transparentlyCore, "TokensDistributed")
        .withArgs(addr1.address, transAmount, verifyAmount, impactAmount);

      expect(await transToken.balanceOf(addr1.address)).to.equal(transAmount);
      expect(await verifyToken.balanceOf(addr1.address)).to.equal(verifyAmount);
      expect(await impactToken.balanceOf(addr1.address)).to.equal(impactAmount);
    });

    it("Only owner can distribute tokens", async function () {
      await expect(transparentlyCore.connect(addr1).distributeTokens(addr1.address, 1, 1, 1))
        .to.be.revertedWith("Ownable: caller is not the owner");
    });
  });
});

