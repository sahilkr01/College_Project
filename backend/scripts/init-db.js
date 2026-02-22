require("dotenv").config();

const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

const DB_HOST = process.env.DB_HOST || "localhost";
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_NAME = process.env.DB_NAME || "construction_hub";

function readSql(fileName) {
  const filePath = path.join(__dirname, "..", "db", fileName);
  return fs.readFileSync(filePath, "utf8");
}

function replaceDatabaseName(sqlText) {
  return sqlText.replace(/\bconstruction_hub\b/g, DB_NAME);
}

async function run() {
  const schemaSql = replaceDatabaseName(readSql("schema.sql"));
  const seedSql = replaceDatabaseName(readSql("seed.sql"));

  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    multipleStatements: true,
  });

  try {
    await connection.query(schemaSql);
    await connection.query(seedSql);
    console.log("Database initialized successfully.");
    console.log(`Database: ${DB_NAME}`);
  } finally {
    await connection.end();
  }
}

run().catch((error) => {
  console.error("Database initialization failed.");
  console.error(error.message);
  process.exit(1);
});

