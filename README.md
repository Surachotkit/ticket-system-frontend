## Ticket System Frontend
Ticket System ใช้ Next.js + TypeScript + Tailwind CSS + Axios

## ✨Features
- CRUD Tickets
- Filter & Search & Sort & Pagination
## Page
```
GET /tickets → get list tickets
GET /tickets/[id] → read detail tickets
POST /tickets/create → create ticket 
```

## Install dependencies
```
npm install
```
## Create .env
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```
## Run Server
```
http://localhost:3000
```

## 🚀 Getting Started
```
npm run dev
```

## Structure
```
ticket-system-frontend/
├── src/
│   ├── app/                     
│   │   ├── layout.tsx            
│   │   ├── page.tsx              
│   │   ├── globals.css           
│   │   │
│   │   ├── api/                  
│   │   │   └── api.ts            
│   │   │
│   │   ├── tickets/              
│   │   │   ├── page.tsx          
│   │   │   │
│   │   │   ├── create/           
│   │   │   │   └── page.tsx      
│   │   │   └── [id]/             
│   │   │       ├── page.tsx         
│   ├── components/               
│   │   ├── Notification.tsx               
│   ├── types/                    
│   │   └── type.ts               
```
