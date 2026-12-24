import "dotenv/config";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { pool } from "./db.js";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const users = [
      {
        id: "11111111-1111-4111-8111-111111111101",
        full_name: "Nguyễn Quang Hoàng",
        email: "buyer@resq.vn",
        phone: null,
        address: "Hai Chau, Da Nang",
        role: "buyer",
      },
      {
        id: "22222222-2222-4222-8222-222222222201",
        full_name: "Corner Kitchen Owner",
        email: "seller@resq.vn",
        phone: "0905333444",
        address: "88 Nguyen Hue, Hai Chau, Da Nang",
        role: "seller",
      },
      {
        id: "22222222-2222-4222-8222-222222222202",
        full_name: "Green Bowl Manager",
        email: "greenbowl@resq.vn",
        phone: "0905555666",
        address: "45 Le Van Hien, Ngu Hanh Son, Da Nang",
        role: "seller",
      },
    ];

    for (const u of users) {
      await conn.query(
        `INSERT INTO users (id, full_name, email, phone, address, role, is_incognito, dietary_preferences, allergies)
         VALUES (?, ?, ?, ?, ?, ?, FALSE, '[]', '[]')
         ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), address = VALUES(address), role = VALUES(role)`,
        [u.id, u.full_name, u.email, u.phone, u.address, u.role],
      );
      await conn.query(
        `INSERT INTO user_auth (user_id, email, password_hash)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
        [u.id, u.email, hashPassword("123456")],
      );
    }

    const shops = [
      {
        id: "33333333-3333-4333-8333-333333333301",
        owner_id: "22222222-2222-4222-8222-222222222201",
        name: "The Corner Kitchen",
        description: "Freshly baked sourdough, pastries, and grilled meal boxes rescued daily.",
        address: "88 Nguyen Hue, Hai Chau, Da Nang",
        latitude: 16.0678,
        longitude: 108.2208,
        verified: true,
        reputation_score: 4.9,
      },
      {
        id: "33333333-3333-4333-8333-333333333302",
        owner_id: "22222222-2222-4222-8222-222222222202",
        name: "Green Bowl Healthy Deli",
        description: "Organic salads, salmon poke bowls, and vegetarian rice boxes.",
        address: "45 Le Van Hien, Ngu Hanh Son, Da Nang",
        latitude: 16.0322,
        longitude: 108.2485,
        verified: true,
        reputation_score: 4.8,
      },
    ];

    for (const s of shops) {
      await conn.query(
        `INSERT INTO shops (id, owner_id, name, description, address, latitude, longitude, verified, reputation_score)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), address = VALUES(address)`,
        [s.id, s.owner_id, s.name, s.description, s.address, s.latitude, s.longitude, s.verified, s.reputation_score],
      );
    }

    const foods = [
      {
        id: "44444444-4444-4444-8444-444444444401",
        shop_id: "33333333-3333-4333-8333-333333333301",
        name: "Grilled Chicken Rice Box",
        description: "Herb-marinated grilled chicken breast with steamed jasmine rice and roasted vegetables.",
        image_url: "/uploads/grilled-chicken-rice.jpg",
        original_price: 75000,
        current_price: 35000,
        quantity_available: 6,
        storage_type: "room_temperature",
        storage_instructions: "Best consumed within 2 hours or refrigerate at 4°C.",
        reheating_instructions: "Microwave for 90 seconds before eating.",
      },
      {
        id: "44444444-4444-4444-8444-444444444402",
        shop_id: "33333333-3333-4333-8333-333333333301",
        name: "Crispy Banh Mi Combo",
        description: "Artisan Vietnamese baguette with grilled pork, pickled carrots, and house pate.",
        image_url: "/uploads/food-banh-mi.jpg",
        original_price: 45000,
        current_price: 20000,
        quantity_available: 8,
        storage_type: "room_temperature",
        storage_instructions: "Keep in paper bag; enjoy within 3 hours.",
        reheating_instructions: "Toast in air fryer for 2 minutes for extra crispiness.",
      },
      {
        id: "44444444-4444-4444-8444-444444444403",
        shop_id: "33333333-3333-4333-8333-333333333302",
        name: "Fresh Salmon Poke Bowl",
        description: "Norwegian salmon cubes, avocado, edamame, and sesame dressing over sushi rice.",
        image_url: "/uploads/salmon-poke-bowl.jpg",
        original_price: 95000,
        current_price: 45000,
        quantity_available: 5,
        storage_type: "refrigerated",
        storage_instructions: "Keep chilled at 2°C – 5°C. Consume today.",
        reheating_instructions: "Serve cold — do not heat.",
      },
      {
        id: "44444444-4444-4444-8444-444444444404",
        shop_id: "33333333-3333-4333-8333-333333333302",
        name: "Community 0đ Vegetarian Bowl",
        description: "Free surplus organic garden salad & brown rice shared for our local community.",
        image_url: "/uploads/vegetarian-garden-bowl.jpg",
        original_price: 55000,
        current_price: 0,
        quantity_available: 4,
        storage_type: "refrigerated",
        storage_instructions: "Keep refrigerated and enjoy within 4 hours.",
        reheating_instructions: "Ready to eat.",
      },
      {
        id: "44444444-4444-4444-8444-444444444405",
        shop_id: "33333333-3333-4333-8333-333333333301",
        name: "Matcha Latte & Pastry Set",
        description: "Iced ceremonial matcha latte paired with a warm butter croissant.",
        image_url: "/uploads/matcha-latte.jpg",
        original_price: 68000,
        current_price: 29000,
        quantity_available: 5,
        storage_type: "refrigerated",
        storage_instructions: "Keep drink chilled; enjoy pastry warm.",
        reheating_instructions: "Warm croissant 30 seconds in oven.",
      },
    ];

    for (const f of foods) {
      await conn.query(
        `INSERT INTO food_items (
          id, shop_id, name, description, image_url, original_price, current_price,
          quantity_available, allergens, storage_type, storage_instructions,
          reheating_instructions, prepared_at, expires_at, pickup_starts_at, pickup_ends_at, status
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, ?,
          NOW(), DATE_ADD(NOW(), INTERVAL 6 HOUR), NOW(), DATE_ADD(NOW(), INTERVAL 4 HOUR), 'active'
        )
        ON DUPLICATE KEY UPDATE
          name = VALUES(name), current_price = VALUES(current_price),
          quantity_available = VALUES(quantity_available), image_url = VALUES(image_url), status = 'active'`,
        [
          f.id, f.shop_id, f.name, f.description, f.image_url,
          f.original_price, f.current_price, f.quantity_available,
          f.storage_type, f.storage_instructions, f.reheating_instructions,
        ],
      );
    }

    const demoBuyerId = "11111111-1111-4111-8111-111111111101";
    const sampleOrders = [
      { suffix: "401", foodId: foods[0].id, shopId: foods[0].shop_id, quantity: 1, amount: 35000, daysAgo: 9 },
      { suffix: "402", foodId: foods[1].id, shopId: foods[1].shop_id, quantity: 2, amount: 40000, daysAgo: 6 },
      { suffix: "403", foodId: foods[2].id, shopId: foods[2].shop_id, quantity: 1, amount: 45000, daysAgo: 3 },
      { suffix: "404", foodId: foods[4].id, shopId: foods[4].shop_id, quantity: 1, amount: 29000, daysAgo: 1 },
    ];
    for (const sample of sampleOrders) {
      const reservationId = `55555555-5555-4555-8555-555555555${sample.suffix}`;
      const orderId = `66666666-6666-4666-8666-666666666${sample.suffix}`;
      await conn.query(
        `INSERT INTO reservations (id, food_item_id, buyer_id, quantity, status, hold_expires_at, deposit_amount)
         VALUES (?, ?, ?, ?, 'picked_up', DATE_SUB(NOW(), INTERVAL 1 DAY), 0)
         ON DUPLICATE KEY UPDATE quantity = VALUES(quantity), status = 'picked_up'`,
        [reservationId, sample.foodId, demoBuyerId, sample.quantity],
      );
      await conn.query(
        `INSERT INTO orders (id, reservation_id, buyer_id, shop_id, total_amount, payment_status, pickup_qr_token, status)
         VALUES (?, ?, ?, ?, ?, 'paid', ?, 'completed')
         ON DUPLICATE KEY UPDATE total_amount = VALUES(total_amount), status = 'completed', payment_status = 'paid'`,
        [orderId, reservationId, demoBuyerId, sample.shopId, sample.amount, `RESQ-DEMO-${sample.suffix}`],
      );
      if (sample.suffix !== "404") {
        await conn.query(
          `INSERT INTO reviews (id, order_id, author_id, shop_id, rating, comment)
           VALUES (?, ?, ?, ?, 5, ?)
           ON DUPLICATE KEY UPDATE rating = 5, comment = VALUES(comment)`,
          [
            `77777777-7777-4777-8777-777777777${sample.suffix}`,
            orderId,
            demoBuyerId,
            sample.shopId,
            ["Fresh and delicious!", "Great value and friendly pickup.", "Loved this meal—will order again."][Number(sample.suffix) - 401],
          ],
        );
      }
    }

    await conn.commit();
    console.log("Seeded demo users, shops, 5 food items, and a buyer profile with completed pickups and reviews.");
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    await pool.end();
  }
}

void main();
