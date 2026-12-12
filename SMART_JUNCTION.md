# TrafficMind: Smart Junction (AI Adaptive Signal)

**Problem:** Delhi/Ghaziabad ke 4-road chauraha pe normal signal har road ko fixed 30-60s deta hai.
Khaali road pe bhi green chalta hai, aur 100 gaadiyan wait karein tab bhi fixed timing chalti hai.

**TrafficMind:** Har road ke camera se YOLO gaadiyan ginta hai, aur signal timing traffic ke hisaab se badalti hai.

| Rule | Kya karta hai |
|---|---|
| Density-based green | Green = 6s + 2s × PCU (10s se 60s ke beech) |
| Priority | Agla green us road ko jiska *load + waiting time* sabse zyada ho |
| Empty skip | Khaali road (PCU < 1.5) ko green nahi milta |
| Gap-out | Green road khaali ho jaye to green turant kaat diya jata hai |
| Fairness | Koi bhi road 120s se zyada red nahi rehti |
| Comparison | Saath mein ek fixed 30s timer chalta hai, waiting time compare karne ke liye |

PCU (Indian): car 1, bike/cycle 0.5, bus/truck 3.

## Features

| Feature | Kaise kaam karta hai |
|---|---|
| **Emergency priority (green corridor)** | Ambulance / fire / police button dabao. Current green safely (yellow → all-red) kat ke us road ko 25s green milta hai. Agar woh road pehle se green hai, to green extend ho jata hai. |
| **Red-light violation (auto challan)** | Har camera pe ek stop line hai. Red signal pe jo gaadi line cross kare, uski photo save hoti hai aur challan banta hai (car/bike ₹1000, bus/truck ₹5000). Photos `ai-service/data/violations/` mein jaati hain. |
| **Accident / jam alerts** | AI khud detect karta hai: (1) 60s+ jam, (2) green milne pe bhi 20s tak queue na hile (possible accident/breakdown). Operator accident/closure report kare to woh road block ho jaati hai (green nahi milta), aur Resolve karne pe wapas cycle mein aa jaati hai. |
| **Forecast** | Pichhle ~3 min ke trend se har road ka +5/+10/+15 min forecast, aur advice ki kis road ko pehle se zyada green dena chahiye. |
| **PDF report** | Ek click mein summary: waiting saved, har road ke stats, violations aur fines, incidents, forecast. |
| **Live alerts feed** | Emergency, violation, incident aur closure, sab ek jagah. |

**Baaki pages bhi live hain:** Dashboard, Live Traffic, Signal Control, Emergency (ambulance buttons ke saath), Accidents (incidents + violations) aur Reports (PDF button) pe upar ek live Smart Junction panel dikhta hai.

> Demo note: recorded videos hamare virtual signal ko follow nahi karte, isliye violations ka rate limit hai (1 per road per 15s). Asli camera jo asli signal pe laga ho, wahan yeh limit hata sakte ho (`VIOLATION_COOLDOWN` in `engine.py`). Stop line ki position `STOP_LINE` mein set hoti hai.

## Chalane ka tarika

**1. AI service** (pehli baar dependencies install karo):

```powershell
cd ai-service
pip install -r requirements.txt
python -m uvicorn app.main:app --port 8001
```

Pehli baar chalne pe YOLO model load hone mein 10-20 second lagte hain.

**2. Frontend** (dusre terminal mein):

```powershell
cd frontend
npm install
npm run dev
```

**3. Browser mein kholo:**

- Bina login: http://localhost:5173/junction-demo
- Login ke baad: sidebar mein **Smart Junction (AI)** (`/signals/smart-junction`)

Page apne aap junction start kar deta hai. Upar ke toggle se **AI Adaptive** aur **Fixed Timer** ke beech switch karke farak dekho.

## Camera / video sources

Default videos `ai-service/data/videos/` mein hain aur loop mein live cam jaise chalte hain:

| Road | File |
|---|---|
| North | indian_traffic.mp4 (signal chowk, day) |
| East | pune.mp4 |
| South | hyderabad.mp4 |
| West | city_road.mp4 (night) |

Asli camera lagana ho (IP Webcam / CCTV RTSP), to `ai-service/.env` mein yeh daalo:

```
JUNCTION_NORTH_SOURCE=http://192.168.1.5:8080/video
JUNCTION_EAST_SOURCE=rtsp://user:pass@192.168.1.20:554/stream1
```

Agar AI service kisi aur port pe chalao, to `frontend/.env` mein `VITE_JUNCTION_API_URL=http://localhost:<port>/api/v1` set karo.

## API

| Method | Path |
|---|---|
| POST | `/api/v1/junction/start`, `/api/v1/junction/stop` |
| POST | `/api/v1/junction/mode` body `{"mode": "adaptive" \| "fixed"}` |
| GET | `/api/v1/junction/state`: signals, counts, metrics, decisions |
| GET | `/api/v1/junction/history`: chart data |
| GET | `/api/v1/junction/frame/{north\|east\|south\|west}`: latest annotated JPEG |
| POST | `/api/v1/junction/emergency` body `{"approach": "south", "vehicle": "ambulance"}` |
| GET | `/api/v1/junction/violations`, `/api/v1/junction/violations/{id}.jpg` |
| GET/POST | `/api/v1/junction/incidents` body `{"approach", "type": "accident\|breakdown\|closure", "note"}` |
| POST | `/api/v1/junction/incidents/{id}/resolve`, `/api/v1/junction/roads/{approach}/reopen` |
| GET | `/api/v1/junction/events`, `/api/v1/junction/forecast`, `/api/v1/junction/report` |

## Code

- `ai-service/app/junction/controller.py`: adaptive signal logic (pure Python)
- `ai-service/app/junction/engine.py`: 4 camera feeds, YOLO worker, tracking, violations
- `ai-service/app/junction/analytics.py`: jam/blockage detection + forecast
- `ai-service/app/api/v1/junction.py`: API
- `frontend/src/pages/signals/SmartJunction.tsx` + `smartJunction.css`: dashboard
- `frontend/src/components/traffic/LiveJunctionPanel.tsx`: live panel on other pages
- `frontend/src/services/junctionApi.ts`, `junctionReport.ts`, `hooks/useJunction.ts`
- Tests: `cd ai-service && python -m pytest tests/test_junction_controller.py`
