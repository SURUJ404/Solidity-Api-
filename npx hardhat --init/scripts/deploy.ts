// import { ethers } from "hardhat";

// async function main() {
//   const ContractApi = await ethers.getContractFactory("contractApi");
//   const contractApi = await ContractApi.deploy();

//   await contractApi.waitForDeployment();

//   console.log(`Contract Address: ${await contractApi.getAddress()}`);
// }

// // Properly handle errors
// main().catch((error) => {
//   console.error(error);
//   process.exitCode = 1;
// });


// ...existing code...
import { ethers } from "hardhat";

async function main() {
  const ContractApi = await ethers.getContractFactory("contractApi");
  const contractApi = await ContractApi.deploy();

  await contractApi.waitForDeployment();

  console.log(`Contract Address: ${await contractApi.getAddress()}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});