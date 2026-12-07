import { readFileSync } from "node:fs";
import mysql from "mysql2/promise";

for (const line of readFileSync("backend/.env", "utf8").split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (match && process.env[match[1]] === undefined) {
    process.env[match[1]] = match[2].replace(/^("|')(.*)\1$/, "$2");
  }
}

const db = await mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || "varnikha_properties",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  charset: "utf8mb4",
});

const image = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=85`;
const projects = [
  { type: "Villas", title: "Willow Grove Villas", locality: "Kollur", price: 9200000, area: 200, unit: "sq yd", beds: 3, photo: "photo-1600596542815-ffad4c1539a9", featured: 1 },
  { type: "Villas", title: "Mokila Garden Villas", locality: "Mokila", price: 14800000, area: 260, unit: "sq yd", beds: 4, photo: "photo-1600047509807-ba8f99d2cdde", featured: 0 },
  { type: "Apartments", title: "Tellapur Heights", locality: "Tellapur", price: 7800000, area: 1250, unit: "sq ft", beds: 2, photo: "photo-1545324418-cc1a3fa10c00", featured: 1 },
  { type: "Apartments", title: "Kokapet Sky Residences", locality: "Kokapet", price: 12600000, area: 1680, unit: "sq ft", beds: 3, photo: "photo-1600607687939-ce8a6c25118c", featured: 0 },
  { type: "Open Plots", title: "Shankarpally Green Fields", locality: "Shankarpally", price: 5200000, area: 300, unit: "sq yd", beds: 0, photo: "photo-1500382017468-9049fed747ef", featured: 1 },
  { type: "Open Plots", title: "Maheshwaram Orchard Plots", locality: "Maheshwaram", price: 3900000, area: 240, unit: "sq yd", beds: 0, photo: "photo-1470770841072-f978cf4d019e", featured: 0 },
  { type: "Independent Houses", title: "Ameenpur Courtyard Homes", locality: "Ameenpur", price: 8600000, area: 167, unit: "sq yd", beds: 3, photo: "photo-1600210492486-724fe5c67fb0", featured: 0 },
  { type: "Independent Houses", title: "Patancheru Family Homes", locality: "Patancheru", price: 6800000, area: 150, unit: "sq yd", beds: 3, photo: "photo-1600607687920-4e2a09cf159d", featured: 0 },
  { type: "Commercial Properties", title: "Kokapet Business Square", locality: "Kokapet", price: 18500000, area: 1800, unit: "sq ft", beds: 0, photo: "photo-1486406146926-c627a92ad1ab", featured: 0 },
  { type: "Commercial Properties", title: "Tellapur Retail Arcade", locality: "Tellapur", price: 11200000, area: 1200, unit: "sq ft", beds: 0, photo: "photo-1497366754035-f200968a6e72", featured: 0 },
];

try {
  await db.beginTransaction();
  for (const [index, project] of projects.entries()) {
    const number = String(index + 1).padStart(2, "0");
    const reference = `WEB-DEMO-${number}`;
    const slug = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${reference.toLowerCase()}`;
    await db.execute(`INSERT INTO properties
      (property_reference,builder_id,title,slug,description,property_type,listing_purpose,price,state,district,city,locality,land_area,area_unit,bedrooms,bathrooms,amenities,is_featured,status,launch_status,review_status)
      VALUES(?,NULL,?,?,?,?,'Buy',?,'Telangana','Rangareddy','Hyderabad',?,?,?,?,?,?,?,'Published','Demo','Approved')
      ON DUPLICATE KEY UPDATE builder_id=NULL,title=VALUES(title),description=VALUES(description),property_type=VALUES(property_type),price=VALUES(price),locality=VALUES(locality),land_area=VALUES(land_area),area_unit=VALUES(area_unit),bedrooms=VALUES(bedrooms),bathrooms=VALUES(bathrooms),amenities=VALUES(amenities),is_featured=VALUES(is_featured),status='Published',launch_status='Demo',review_status='Approved'`, [
      reference, project.title, slug,
      `Demo listing for website review. Project details, prices, images and availability are illustrative and must be verified before a purchase decision.`,
      project.type, project.price, project.locality, project.area, project.unit, project.beds,
      project.beds ? 3 : 0, JSON.stringify(["Gated community", "24/7 security", "Well-connected location"]), project.featured,
    ]);
    const [[row]] = await db.execute("SELECT id FROM properties WHERE property_reference=?", [reference]);
    await db.execute("DELETE FROM property_images WHERE property_id=?", [row.id]);
    await db.execute("INSERT INTO property_images(property_id,image_path,is_primary,display_order) VALUES(?,?,1,0)", [row.id, image(project.photo)]);
  }
  await db.commit();
  console.log(`Added ${projects.length} non-builder demo projects to the admin Projects list.`);
} catch (error) {
  await db.rollback();
  throw error;
} finally {
  await db.end();
}
