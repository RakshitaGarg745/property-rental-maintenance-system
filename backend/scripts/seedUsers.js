
const bcrypt = require("bcrypt");
const pool = require("../config/db");

const users = [
    {
        name: "BUSY Property Manager",
        email: "manager@busy-demo.com",
        password: "Manager@12345",
        role: "manager"
    },
    {
        name: "BUSY Maintenance Contractor",
        email: "contractor@busy-demo.com",
        password: "Contractor@12345",
        role: "contractor"
    }
];

async function seedUsers() {
    try {
        for (const user of users) {
            const passwordHash = await bcrypt.hash(
                user.password,
                12
            );

            await pool.query(
                `INSERT INTO users
                 (name, email, password_hash, role)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (LOWER(email))
                 DO UPDATE SET
                    name = EXCLUDED.name,
                    password_hash = EXCLUDED.password_hash,
                    role = EXCLUDED.role`,
                [
                    user.name,
                    user.email,
                    passwordHash,
                    user.role
                ]
            );

            console.log(`${user.role} account created/updated`);
        }

        console.log("Demo users seeded successfully!");

    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

seedUsers();
