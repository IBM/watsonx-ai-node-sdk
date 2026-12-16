/**
 * (C) Copyright IBM Corp. 2020.
 *
 * Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except
 * in compliance with the License. You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under the License
 * is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express
 * or implied. See the License for the specific language governing permissions and limitations under
 * the License.
 */

import fs from 'fs';
import dotenv from 'dotenv';
import path from 'path';
import { isIbmCloudUrl } from '../../src/helpers/validators';

// this variable will either hold the normal `describe` method from `jest`
// or will be an alias for `describe.skip` from `jest` (skipping all tests)
let describeToUse: jest.Describe;

// this variable holds the name of the file passed into prepareTests.
let configFilename: string;

let configFileExists: any;

// `filename` is the location of the credentials file
// returns the appropriate "describe" to be used for the tests.
function prepareTests(filename: string) {
  // Save off the name of the config file.
  configFilename = filename;

  configFileExists = fs.existsSync(filename);

  if (configFileExists) {
    // set the filepath as an environment variable so that the
    // service factory can find it.
    process.env.IBM_CREDENTIALS_FILE = filename;

    describeToUse = describe;
  } else {
    describeToUse = describe.skip.bind(describe);
    describeToUse.skip = describeToUse;
  }

  return describeToUse;
}

const getDescribe = () => describeToUse;

// This function will load the contents of "configFilename" and
// set the properties as environment variables.
function loadEnv() {
  if (configFileExists) {
    dotenv.config({ path: path.resolve(process.cwd(), configFilename) });
  }
}

// This function will load the contents of "configFilename" and return the
// property/value pairs in an object.
function loadConfig() {
  if (configFileExists) {
    return dotenv.parse(fs.readFileSync(configFilename));
  }
  return {};
}

function checkCPD() {
  if (process.env.WATSONX_AI_SERVICE_URL && isIbmCloudUrl(process.env.WATSONX_AI_SERVICE_URL)) {
    describeToUse = describe.skip.bind(describe);
    describeToUse.skip = describeToUse;
  }
  return describeToUse;
}

export { checkCPD, loadConfig, loadEnv, getDescribe, prepareTests };
