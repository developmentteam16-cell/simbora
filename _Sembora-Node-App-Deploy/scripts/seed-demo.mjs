import { readFileSync } from "node:fs";
import mysql from "mysql2/promise";

for (const line of readFileSync("backend/.env", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
}
const db = await mysql.createConnection({ host: process.env.DB_HOST || "localhost", port: Number(process.env.DB_PORT || 3306), database: process.env.DB_NAME || "varnikha_properties", user: process.env.DB_USER || "root", password: process.env.DB_PASSWORD || "", charset: "utf8mb4" });
try {
  const [columns] = await db.query("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='builders'");
  const present = new Set(columns.map((c) => c.COLUMN_NAME));
  for (const [name, definition] of [["tagline","VARCHAR(180) NULL"],["description","TEXT NULL"],["website_url","VARCHAR(255) NULL"],["logo_path","VARCHAR(500) NULL"],["account_status","ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending'"],["reviewed_at","DATETIME NULL"],["review_notes","VARCHAR(1000) NULL"]]) {
    if (!present.has(name)) await db.query(`ALTER TABLE builders ADD COLUMN ${name} ${definition}`);
  }
  const [propertyColumns] = await db.query("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='properties'");
  const propertyPresent = new Set(propertyColumns.map((c) => c.COLUMN_NAME));
  for (const [name, definition] of [["review_status","ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending'"],["review_notes","VARCHAR(1000) NULL"],["reviewed_at","DATETIME NULL"]]) {
    if (!propertyPresent.has(name)) await db.query(`ALTER TABLE properties ADD COLUMN ${name} ${definition}`);
  }
  await db.query("UPDATE properties SET review_status='Approved' WHERE property_reference LIKE 'DEMO-%' AND launch_status='Demo'");

  await db.beginTransaction();
  await db.query(`INSERT IGNORE INTO website_settings(setting_key,setting_value) VALUES
    ('business_name','Varnika Properties'),('website_name','Varnika Properties'),
    ('phone','+917207887445'),('whatsapp','917207887445'),
    ('hero_heading','Find Your Perfect Project in Hyderabad'),
    ('hero_description','Explore villas, apartments and open plots across Hyderabad.')`);
  await db.execute(`INSERT INTO builders(name,company_name,tagline,description,website_url,logo_path,email,phone,password_hash,is_active,verified_at,account_status)
    VALUES(?,?,?,?,?,?,?,?,?,1,NOW(),'Approved') ON DUPLICATE KEY UPDATE name=VALUES(name),tagline=VALUES(tagline),description=VALUES(description),website_url=VALUES(website_url),logo_path=VALUES(logo_path),is_active=1,verified_at=COALESCE(verified_at,NOW()),account_status='Approved'`, [
    "Aarav Mehta", "ABC Developers", "Thoughtfully planned homes across Hyderabad",
    "Demo builder profile for the Varnika client presentation. Company information and sample projects are illustrative and should be replaced with verified details before launch.",
    "", "", "demo-builder@example.invalid", "0000000000", "!DEMO_PROFILE_NOT_FOR_LOGIN!",
  ]);
  const [[builder]] = await db.execute("SELECT id FROM builders WHERE email=?", ["demo-builder@example.invalid"]);
  const images = {
    villa: ["photo-1600596542815-ffad4c1539a9","photo-1600607687939-ce8a6c25118c","photo-1600210492486-724fe5c67fb0"],
    apartment: ["photo-1545324418-cc1a3fa10c00","photo-1497366754035-f200968a6e72"],
    plots: ["photo-1500382017468-9049fed747ef","photo-1470770841072-f978cf4d019e"],
    villa2: ["photo-1600047509807-ba8f99d2cdde","photo-1613977257363-707ba9348227"],
    apartment2: ["photo-1600607687920-4e2a09cf159d","photo-1600210492486-724fe5c67fb0"],
  };
  const projects = [
    {ref:"DEMO-VILLA-01",slug:"demo-villas-kollur",title:"Example Villas Project",type:"Villas",price:9900000,locality:"Kollur",area:200,unit:"sq yd",beds:3,status:"Published",launch:"Demo",featured:1,images:images.villa,amenities:["Gated community","Clubhouse","Landscaped gardens","24/7 security"]},
    {ref:"DEMO-APT-01",slug:"demo-apartments-tellapur",title:"Example Apartments",type:"Apartments",price:12000000,locality:"Tellapur",area:1500,unit:"sq ft",beds:3,status:"Published",launch:"Demo",featured:1,images:images.apartment,amenities:["Clubhouse","Swimming pool","Fitness centre","Power backup"]},
    {ref:"DEMO-PLOT-01",slug:"demo-open-plots-shankarpally",title:"Example Open Plots",type:"Open Plots",price:6000000,locality:"Shankarpally",area:400,unit:"sq yd",beds:0,status:"Published",launch:"Demo",featured:1,images:images.plots,amenities:["Blacktop roads","Street lighting","Water connection","Gated layout"]},
    {ref:"DEMO-VILLA-02",slug:"demo-garden-villas-kokapet",title:"Garden Villas Preview",type:"Villas",price:14500000,locality:"Kokapet",area:240,unit:"sq yd",beds:4,status:"Draft",launch:"Demo",featured:0,images:images.villa2,amenities:["Gated community","Private garden","Clubhouse"]},
    {ref:"DEMO-APT-02",slug:"demo-residences-ameenpur",title:"Residences Preview",type:"Apartments",price:8500000,locality:"Ameenpur",area:1200,unit:"sq ft",beds:2,status:"Draft",launch:"Demo",featured:0,images:images.apartment2,amenities:["Lift","Security","Children's play area"]},
  ];
  for (const p of projects) {
    await db.execute(`INSERT INTO properties(property_reference,builder_id,title,slug,description,property_type,listing_purpose,price,state,district,city,locality,land_area,area_unit,bedrooms,bathrooms,amenities,is_featured,status,launch_status,review_status)
      VALUES(?,?,?,?,?,?,'Buy',?,'Telangana','Rangareddy','Hyderabad',?,?,?,?,?,?,?,?,?,'Approved')
      ON DUPLICATE KEY UPDATE builder_id=VALUES(builder_id),title=VALUES(title),description=VALUES(description),property_type=VALUES(property_type),price=VALUES(price),locality=VALUES(locality),land_area=VALUES(land_area),area_unit=VALUES(area_unit),bedrooms=VALUES(bedrooms),amenities=VALUES(amenities),is_featured=VALUES(is_featured),status=VALUES(status),launch_status=VALUES(launch_status),review_status='Approved'`, [
      p.ref,builder.id,p.title,p.slug,`DEMO PROJECT — Sample content for client presentation. Prices, availability, photographs and amenities are illustrative and must be verified before publication.`,p.type,p.price,p.locality,p.area,p.unit,p.beds,p.beds?3:0,JSON.stringify(p.amenities),p.featured,p.status,p.launch,
    ]);
    const [[row]] = await db.execute("SELECT id FROM properties WHERE property_reference=?", [p.ref]);
    await db.execute("DELETE FROM property_images WHERE property_id=?", [row.id]);
    for (const [index, photo] of p.images.entries()) await db.execute("INSERT INTO property_images(property_id,image_path,is_primary,display_order) VALUES(?,?,?,?)", [row.id,`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1400&q=85`,index===0?1:0,index]);
  }
  const demoReferences = projects.slice(0,3).map((p) => p.ref);
  for (const [index, reference] of demoReferences.entries()) {
    const [[property]] = await db.execute("SELECT id FROM properties WHERE property_reference=?", [reference]);
    await db.execute("INSERT INTO property_views(property_id,viewed_on,view_count) VALUES(?,CURDATE(),?) ON DUPLICATE KEY UPDATE view_count=VALUES(view_count)", [property.id,[850,900,750][index]]);
    const customer = `Demo Buyer ${String(index+1).padStart(2,"0")}`;
    const [[existing]] = await db.execute("SELECT id FROM enquiries WHERE customer_name=? AND message LIKE '%DEMO PRESENTATION SAMPLE%' LIMIT 1", [customer]);
    if (!existing) await db.execute("INSERT INTO enquiries(customer_name,phone,enquiry_type,property_id,message) VALUES(?,?, 'Demo', ?, ?)", [customer,`000000000${index+1}`,property.id,"DEMO PRESENTATION SAMPLE — not a real customer enquiry."]);
  }
  const [[villa]] = await db.execute("SELECT id FROM properties WHERE property_reference=?", [demoReferences[0]]);
  const [[visit]] = await db.execute("SELECT id FROM site_visits WHERE customer_name='Demo Site Visitor' AND notes='DEMO PRESENTATION SAMPLE — not a real booking.' LIMIT 1");
  if (!visit) await db.execute("INSERT INTO site_visits(property_id,builder_id,customer_name,phone,preferred_date,status,notes) VALUES(?,?, 'Demo Site Visitor','0000000000',DATE_ADD(CURDATE(),INTERVAL 3 DAY),'New','DEMO PRESENTATION SAMPLE — not a real booking.')", [villa.id,builder.id]);
  await db.commit();
  console.log(`Seeded ${projects.length} clearly labeled demo projects and the ABC Developers demo profile.`);
} catch (error) {
  await db.rollback();
  throw error;
} finally { await db.end(); }
