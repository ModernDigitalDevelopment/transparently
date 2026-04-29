
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);

  const TRANSToken = await ethers.getContractFactory("TRANSToken");
  const transToken = await TRANSToken.deploy(deployer.address);
  await transToken.waitForDeployment();
  console.log("TRANSToken deployed to:", transToken.target);

  const VERIFYToken = await ethers.getContractFactory("VERIFYToken");
  const verifyToken = await VERIFYToken.deploy(deployer.address);
  await verifyToken.waitForDeployment();
  console.log("VERIFYToken deployed to:", verifyToken.target);

  const IMPACTToken = await ethers.getContractFactory("IMPACTToken");
  const impactToken = await IMPACTToken.deploy(deployer.address);
  await impactToken.waitForDeployment();
  console.log("IMPACTToken deployed to:", impactToken.target);

  const TransparentlyCore = await ethers.getContractFactory("TransparentlyCore");
  const transparentlyCore = await TransparentlyCore.deploy(deployer.address);
  await transparentlyCore.waitForDeployment();
  console.log("TransparentlyCore deployed to:", transparentlyCore.target);

  // Set the token addresses in the TransparentlyCore contract (if needed, or handle in constructor)
  // For now, the constructor handles it by deploying new instances.

  console.log("Deployment complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


