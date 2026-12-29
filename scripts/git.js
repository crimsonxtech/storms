
import { execSync } from "node:child_process";

const message = process.argv.slice(2).join(" ") || "update";

function run(command) {
    execSync(command, { stdio: "inherit" });
}

try {
    run("git add .");

    run(`git commit -m "${message.replace(/"/g, '\\"')}"`);

    run("git push");

    console.log("\nSuccessfully pushed to GitHub!");
} catch (error) {
    console.error("\nGit operation failed.");
    process.exit(1);
}
