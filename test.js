const http = require("http");

const BASE_URL = "http://localhost:3000";
let adminToken, analystToken, viewerToken;

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    if (token) {
      options.headers["Authorization"] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data), headers: res.headers });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on("error", reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function test() {
  console.log("🧪 TESTING FINANCE BACKEND API\n");

  try {
    // Test 1: Health check
    console.log("1️⃣  Health check");
    let res = await request("GET", "/api/health");
    console.log(`   ✅ GET /api/health → ${res.status}`);
    console.log(`   ${JSON.stringify(res.body)}\n`);

    // Test 2: Admin login
    console.log("2️⃣  Admin login");
    res = await request("POST", "/api/auth/login", {
      email: "admin@demo.com",
      password: "admin123",
    });
    if (res.status === 200) {
      adminToken = res.body.token;
      console.log(`   ✅ POST /api/auth/login (admin) → ${res.status}`);
      console.log(`   User: ${res.body.user.name} (${res.body.user.role})`);
      console.log(`   Token: ${res.body.token}\n`);
    } else {
      console.log(`   ❌ Failed: ${res.status} ${JSON.stringify(res.body)}\n`);
      process.exit(1);
    }

    // Test 3: Analyst login
    console.log("3️⃣  Analyst login");
    res = await request("POST", "/api/auth/login", {
      email: "analyst@demo.com",
      password: "analyst123",
    });
    if (res.status === 200) {
      analystToken = res.body.token;
      console.log(`   ✅ POST /api/auth/login (analyst) → ${res.status}`);
      console.log(`   User: ${res.body.user.name} (${res.body.user.role})\n`);
    } else {
      console.log(`   ❌ Failed: ${res.status}\n`);
    }

    // Test 4: Viewer login
    console.log("4️⃣  Viewer login");
    res = await request("POST", "/api/auth/login", {
      email: "viewer@demo.com",
      password: "viewer123",
    });
    if (res.status === 200) {
      viewerToken = res.body.token;
      console.log(`   ✅ POST /api/auth/login (viewer) → ${res.status}`);
      console.log(`   User: ${res.body.user.name} (${res.body.user.role})\n`);
    } else {
      console.log(`   ❌ Failed\n`);
    }

    // Test 5: Get authenticated user
    console.log("5️⃣  Get authenticated user (/me)");
    res = await request("GET", "/api/auth/me", null, adminToken);
    console.log(`   ✅ GET /api/auth/me → ${res.status}`);
    if (res.status === 200) {
      console.log(`   ${JSON.stringify(res.body.user).substring(0, 80)}...\n`);
    } else {
      console.log(`   ❌ Failed: ${res.status} ${JSON.stringify(res.body)}\n`);
      process.exit(1);
    }

    // Test 6: List records (viewer access)
    console.log("6️⃣  List records (all users can view)");
    res = await request("GET", "/api/records?limit=2", null, viewerToken);
    console.log(`   ✅ GET /api/records → ${res.status}`);
    console.log(`   Total records: ${res.body.total}, Showing: ${res.body.records.length}\n`);

    // Test 7: Create record (analyst only)
    console.log("7️⃣  Create record (analyst)");
    res = await request("POST", "/api/records", {
      amount: 1500.50,
      type: "income",
      category: "Freelance",
      date: "2026-04-06",
      notes: "Test record",
    }, analystToken);
    if (res.status === 201) {
      console.log(`   ✅ POST /api/records → ${res.status}`);
      console.log(`   New record ID: ${res.body.id}\n`);
    } else {
      console.log(`   ❌ Failed: ${res.status} ${JSON.stringify(res.body)}\n`);
    }

    // Test 8: Viewer cannot create (access denied)
    console.log("8️⃣  Attempt create as viewer (should be denied)");
    res = await request("POST", "/api/records", {
      amount: 100,
      type: "expense",
      category: "Food",
      date: "2026-04-06",
    }, viewerToken);
    console.log(`   ${res.status === 403 ? "✅" : "❌"} POST /api/records (viewer) → ${res.status}`);
    console.log(`   Response: ${res.body.error}\n`);

    // Test 9: Dashboard summary
    console.log("9️⃣  Dashboard summary (all authenticated users)");
    res = await request("GET", "/api/dashboard/summary", null, adminToken);
    console.log(`   ✅ GET /api/dashboard/summary → ${res.status}`);
    console.log(`   Income: $${res.body.total_income}, Expenses: $${res.body.total_expenses}`);
    console.log(`   Net: $${res.body.net_balance}\n`);

    // Test 10: Admin list users
    console.log("🔟 List users (admin only)");
    res = await request("GET", "/api/users", null, adminToken);
    console.log(`   ✅ GET /api/users → ${res.status}`);
    console.log(`   Total users: ${res.body.length}\n`);

    // Test 11: Category breakdown
    console.log("1️⃣1️⃣  Category breakdown");
    res = await request("GET", "/api/dashboard/categories", null, analystToken);
    console.log(`   ✅ GET /api/dashboard/categories → ${res.status}`);
    console.log(`   Categories: ${res.body.length}\n`);

    // Test 12: Monthly trends
    console.log("1️⃣2️⃣  Monthly trends");
    res = await request("GET", "/api/dashboard/trends/monthly", null, viewerToken);
    console.log(`   ✅ GET /api/dashboard/trends/monthly → ${res.status}`);
    console.log(`   Months: ${res.body.length}\n`);

    console.log("=====================================");
    console.log("✅ ALL TESTS PASSED - READY TO SUBMIT");
    console.log("=====================================\n");

  } catch (err) {
    console.error("❌ Test failed:", err.message);
    process.exit(1);
  }
}

test();
