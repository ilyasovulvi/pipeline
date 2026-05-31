const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const colors = {
  reset: "\x1b[0m",
  info: "\x1b[36m",   
  success: "\x1b[32m", 
  error: "\x1b[31m",   
  warning: "\x1b[33m"  
};

function log(message, type = 'info') {
  const timestamp = new Date().toISOString();
  console.log(`${colors[type]}[${timestamp}] [CI/CD] ${message}${colors.reset}`);
}

function runStep(stepName, command) {
  log(`Starting Step: ${stepName}...`, 'info');
  try {
    execSync(command, { stdio: 'inherit' });
    log(`Step Succeeded: ${stepName} \n`, 'success');
  } catch (error) {
    log(`Step Failed: ${stepName} `, 'error');
    log(`Pipeline halted due to critical error in [${stepName}].`, 'error');
    process.exit(1);
  }
}

function simulateDeployment() {
  log('Starting Step: Mock Deployment...', 'info');
  
  const sourceDir = path.join(__dirname, 'dist'); 
  const deployDir = path.join(__dirname, 'mock-production-server');

  try {
    if (!fs.existsSync(sourceDir)) {
      throw new Error(`Build directory "${sourceDir}" not found. Run the build step first.`);
    }

    if (fs.existsSync(deployDir)) {
      log(`Cleaning existing deployment directory at: ${deployDir}`, 'warning');
      fs.rmSync(deployDir, { recursive: true, force: true });
    }
    fs.mkdirSync(deployDir, { recursive: true });

    log(`Deploying assets from ${sourceDir} to ${deployDir}...`, 'info');
    fs.cpSync(sourceDir, deployDir, { recursive: true });

    log(`Step Succeeded: Mock Deployment `, 'success');
    log(`Application is live at local path: ${deployDir}\n`, 'success');
  } catch (error) {
    log(`Deployment Failed: ${error.message} `, 'error');
    process.exit(1);
  }
}

function runPipeline() {
  console.log("=================================================================");
  log(" Triggering Manual CI/CD Pipeline Execution", "info");
  console.log("=================================================================\n");

  runStep("Automated Linting", "npm run lint");

  runStep("TypeScript Type Check", "npm run type-check");

  runStep("Automated Testing", "npm run test:run");

  runStep("Production Building", "npm run build");

  simulateDeployment();

  console.log("=================================================================");
  log(" Pipeline Finished Successfully! All stages passed.", "success");
  console.log("=================================================================");
}

runPipeline();