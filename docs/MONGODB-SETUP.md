# MongoDB setup notes

- This project uses MongoDB 7 through Prisma ORM.
- Model IDs are MongoDB ObjectIds (`_id`); relation fields store ObjectId references.
- Monetary values use BSON Decimal128.
- The Docker Compose database runs as a single-node replica set named `rs0`. Prisma multi-document transactions require a replica set; a standalone `mongod` is not sufficient.
- Local connection string: `mongodb://localhost:27017/velozity_inventory?replicaSet=rs0&directConnection=true`.
- For MongoDB Atlas, use the Atlas SRV connection string and ensure the cluster is a replica set (Atlas replica sets support transactions).
- Apply the Prisma data model with `npx prisma db push`; MongoDB does not use Prisma's SQL migration workflow.
- If switching from the earlier relational-database bundle, this change updates the application schema and database configuration; it does not automatically migrate existing database records. Start with an empty MongoDB database and run the seed command, or perform a separately planned data migration.
