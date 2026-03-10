#!/usr/bin/env node

/**
 * MA Cake Platform - Startup Diagnostic Tool
 * Checks if all required services are running
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const execAsync = promisify(exec);

const checks = {
  mongodb: false,
  ollama: false,
  database: false,
};

console.log('🔍 MA Cake Platform - Diagnostic Check\n');

// Check MongoDB
async function checkMongoDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ma-cake-platform');
    console.log('✅ MongoDB: Connected');
    checks.mongodb = true;
    
    // Check if database has data
    const collections = await mongoose.connection.db.listCollections().toArray();
    if (collections.length > 0) {
      console.log(`✅ Database: ${collections.length} collections found`);
      checks.database = true;
    } else {
      console.log('⚠️  Database: Empty - Run "npm run seed" to populate');
    }
    
    await mongoose.disconnect();
  } catch (error) {
    console.log('❌ MongoDB: Not running or connection failed');
    console.log(`   Error: ${error.message}`);
    console.log('   Fix: Start MongoDB with "mongod" or install from https://www.mongodb.com/try/download/community');
  }
}

// Check Ollama
async function checkOllama() {
  try {
    const response = await fetch('http://localhost:11434/api/tags');
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Ollama: Running');
      
      const hasPhiMini = data.models?.some(m => m.name.includes('phi3'));
      const hasNomic = data.models?.some(m => m.name.includes('nomic'));
      
      if (hasPhiMini) {
        console.log('✅ Phi3 Mini: Installed');
      } else {
        console.log('⚠️  Phi3 Mini: Not found - Run "ollama pull phi3:mini"');
      }
      
      if (hasNomic) {
        console.log('✅ Nomic Embed: Installed');
      } else {
        console.log('⚠️  Nomic Embed: Not found - Run "ollama pull nomic-embed-text"');
      }
      
      checks.ollama = true;
    }
  } catch (error) {
    console.log('❌ Ollama: Not running');
    console.log('   Fix: Start Ollama with "ollama serve" or install from https://ollama.ai');
  }
}

// Run all checks
async function runDiagnostics() {
  await checkMongoDB();
  await checkOllama();
  
  console.log('\n📊 Summary:');
  console.log(`MongoDB: ${checks.mongodb ? '✅' : '❌'}`);
  console.log(`Database: ${checks.database ? '✅' : '⚠️'}`);
  console.log(`Ollama: ${checks.ollama ? '✅' : '❌'}`);
  
  if (checks.mongodb && checks.database && checks.ollama) {
    console.log('\n🎉 All systems ready! Run "npm run dev" to start the server.');
  } else {
    console.log('\n⚠️  Some services need attention. Fix the issues above and try again.');
  }
  
  process.exit(checks.mongodb && checks.database ? 0 : 1);
}

runDiagnostics();
