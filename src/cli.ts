#!/usr/bin/env node
import { Command } from "commander";
import { resolve } from "path";
import { existsSync, statSync } from "fs";
import chalk from "chalk";
import { walkFiles } from "./fileWalker.js";
import { runScan } from "./scanner.js";
import { printReport } from "./reporter.js";

const program = new Command();

program
  .name("launchguard")
  .description("Detect launch-critical security and architecture risks in AI-generated apps.")
  .version("1.0.0");

program
  .command("scan <path>")
  .description("Scan a project directory for launch risks")
  .action(async (inputPath: string) => {
    const projectPath = resolve(inputPath);

    if (!existsSync(projectPath)) {
      console.error(chalk.red(`\n  Error: Path does not exist: ${projectPath}\n`));
      process.exit(1);
    }

    if (!statSync(projectPath).isDirectory()) {
      console.error(chalk.red(`\n  Error: Path is not a directory: ${projectPath}\n`));
      process.exit(1);
    }

    console.log(chalk.dim(`\n  Scanning ${projectPath}...`));

    try {
      const files = await walkFiles(projectPath);

      if (files.length === 0) {
        console.log(chalk.yellow("\n  No scannable files found in the given path.\n"));
        process.exit(0);
      }

      const result = runScan(files, projectPath);
      printReport(result);

      const hasCritical = result.findings.some((f) => f.severity === "critical");
      process.exit(hasCritical ? 1 : 0);
    } catch (err) {
      console.error(chalk.red(`\n  Scan failed: ${(err as Error).message}\n`));
      process.exit(1);
    }
  });

program.parse(process.argv);
