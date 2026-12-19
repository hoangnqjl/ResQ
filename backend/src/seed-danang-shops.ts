import "dotenv/config";
import { pool } from "./db.js";

const OWNER_ID = "22222222-2222-4222-8222-222222222201";

const DANANG_SHOPS = [
  {
    id: "33333333-3333-4333-8333-333333333311",
    name: "Bánh Mì Bà Lan",
    description: "Tiệm bánh mì truyền thống nổi tiếng Đà Nẵng — chả bò, pate, thịt nguội nóng giòn mỗi chiều.",
    address: "62 Trưng Nữ Vương, Hải Châu, Đà Nẵng",
    latitude: 16.0604,
    longitude: 108.2212,
    reputation_score: 4.9,
    food: {
      id: "44444444-4444-4444-8444-444444444411",
      name: "Bánh Mì Chả Bò Đặc Biệt",
      description: "Bánh mì giòn rụm kèm chả bò Đà Nẵng, pate gan và rau thơm tươi.",
      image_url: "/uploads/food-banh-mi.jpg",
      original_price: 35000,
      current_price: 15000,
      quantity_available: 7,
    },
  },
  {
    id: "33333333-3333-4333-8333-333333333312",
    name: "Bún Chả Cá 109",
    description: "Bún chả cá thu tươi ngon chuẩn vị Đà Nẵng, nước dùng thanh ngọt.",
    address: "109 Nguyễn Chí Thanh, Hải Châu, Đà Nẵng",
    latitude: 16.0715,
    longitude: 108.2215,
    reputation_score: 4.8,
    food: {
      id: "44444444-4444-4444-8444-444444444412",
      name: "Bún Chả Cá Thu Tô Lớn",
      description: "Chả cá thu chiên & hấp, bí đỏ, măng tươi và nước dùng hầm xương cá.",
      image_url: "/uploads/food-beef-noodles.jpg",
      original_price: 45000,
      current_price: 22000,
      quantity_available: 5,
    },
  },
  {
    id: "33333333-3333-4333-8333-333333333313",
    name: "Mì Quảng Bà Mua",
    description: "Đặc sản Mì Quảng tôm thịt gà ta nổi tiếng trung tâm Hải Châu.",
    address: "19 Trần Bình Trọng, Hải Châu, Đà Nẵng",
    latitude: 16.0668,
    longitude: 108.2189,
    reputation_score: 4.9,
    food: {
      id: "44444444-4444-4444-8444-444444444413",
      name: "Mì Quảng Gà Ta & Tôm Thịt",
      description: "Sợi mì vàng mềm, gà ta rim đậm đà, đậu phộng rang và bánh tráng mè.",
      image_url: "/uploads/food-chicken-rice.jpg",
      original_price: 55000,
      current_price: 25000,
      quantity_available: 6,
    },
  },
  {
    id: "33333333-3333-4333-8333-333333333314",
    name: "Cơm Gà A Hải",
    description: "Cơm gà quay giòn da chuẩn vị Đà Nẵng gần Cầu Rồng.",
    address: "96 Phan Châu Trinh, Hải Châu, Đà Nẵng",
    latitude: 16.0682,
    longitude: 108.2202,
    reputation_score: 4.8,
    food: {
      id: "44444444-4444-4444-8444-444444444414",
      name: "Cơm Gà Quay Giòn Da",
      description: "Đùi gà quay da giòn, cơm chiên nghệ thơm dẻo kèm kim chi nhà làm.",
      image_url: "/uploads/grilled-chicken-rice.jpg",
      original_price: 65000,
      current_price: 30000,
      quantity_available: 4,
    },
  },
  {
    id: "33333333-3333-4333-8333-333333333315",
    name: "Tiệm Bánh Đồng Tiến",
    description: "Bánh ngọt, bánh mì tươi nướng mỗi ngày khu vực Ngũ Hành Sơn.",
    address: "128 Lê Văn Hiến, Ngũ Hành Sơn, Đà Nẵng",
    latitude: 16.0345,
    longitude: 108.2480,
    reputation_score: 4.7,
    food: {
      id: "44444444-4444-4444-8444-444444444415",
      name: "Túi Bánh Ngọt Cuối Ngày (0đ Sẻ Chia)",
      description: "Combo bánh bông lan & bánh mì bơ sữa tươi trong ngày dành tặng cộng đồng.",
      image_url: "/uploads/food-berry-pancakes.jpg",
      original_price: 50000,
      current_price: 0,
      quantity_available: 5,
    },
  },
];

async function main() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const s of DANANG_SHOPS) {
      await conn.query(
        `INSERT INTO shops (id, owner_id, name, description, address, latitude, longitude, verified, reputation_score)
         VALUES (?, ?, ?, ?, ?, ?, ?, TRUE, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), address = VALUES(address), latitude = VALUES(latitude), longitude = VALUES(longitude)`,
        [s.id, OWNER_ID, s.name, s.description, s.address, s.latitude, s.longitude, s.reputation_score],
      );
      const f = s.food;
      await conn.query(
        `INSERT INTO food_items (
          id, shop_id, name, description, image_url, original_price, current_price,
          quantity_available, allergens, storage_type, storage_instructions,
          reheating_instructions, prepared_at, expires_at, pickup_starts_at, pickup_ends_at, status
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, '[]', 'room_temperature',
          'Best consumed within 2 hours or refrigerate at 4°C.',
          'Reheat gently before serving.',
          NOW(), DATE_ADD(NOW(), INTERVAL 6 HOUR), NOW(), DATE_ADD(NOW(), INTERVAL 4 HOUR), 'active'
        )
        ON DUPLICATE KEY UPDATE
          name = VALUES(name), current_price = VALUES(current_price),
          quantity_available = VALUES(quantity_available), image_url = VALUES(image_url), status = 'active'`,
        [f.id, s.id, f.name, f.description, f.image_url, f.original_price, f.current_price, f.quantity_available],
      );
    }
    await conn.commit();
    console.log(`Seeded ${DANANG_SHOPS.length} real Da Nang restaurants and meals into MySQL.`);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    await pool.end();
  }
}

void main();
