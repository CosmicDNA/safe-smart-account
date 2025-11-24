import { task } from "hardhat/config";
import { HardhatRuntimeEnvironment } from "hardhat/types";
import fs from "fs";
import path from "path";

task("verify-all", "Verifies all deployed contracts on a given network").setAction(async (_, hre: HardhatRuntimeEnvironment) => {
    const networkName = hre.network.name;
    const deploymentsDir = path.join(hre.config.paths.deployments, networkName);

    if (!fs.existsSync(deploymentsDir)) {
        console.error(`Error: Deployments directory not found for network '${networkName}' at '${deploymentsDir}'`);
        process.exit(1);
    }

    console.log(`🔍 Starting verification for all contracts on network: ${networkName}`);
    console.log("----------------------------------------------------");

    const files = fs.readdirSync(deploymentsDir);

    for (const file of files) {
        if (!file.endsWith(".json")) {
            continue;
        }

        const contractName = path.basename(file, ".json");
        console.log(`Verifying ${contractName}...`);

        try {
            const deploymentData = JSON.parse(fs.readFileSync(path.join(deploymentsDir, file), "utf-8"));
            const address = deploymentData.address;
            const constructorArguments = deploymentData.args || [];

            await hre.run("verify:verify", {
                address: address,
                constructorArguments: constructorArguments,
            });

            console.log(`✅ Successfully submitted verification for ${contractName} at ${address}`);
        } catch (error: unknown) {
            console.error(`❌ Failed to verify ${contractName}:`, error);
        } finally {
            console.log("----------------------------------------------------");
        }
    }

    console.log("🎉 All contract verification requests submitted.");
});

export {};
