import { config } from 'dotenv';
config();
import app from './app.js';
import { connectMongoAndSeed } from './startup/mongo.js';
import { ensureSqlSchema } from './startup/sql.js';

const port = process.env.PORT || 4000;
app.listen(port, () => {});
connectMongoAndSeed();
ensureSqlSchema();
