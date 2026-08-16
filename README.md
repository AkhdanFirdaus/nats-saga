# Microservices + NATS Local Learning Lab

> **Studi kasus:** Mini Barber Booking System
> **Tujuan:** memahami microservices, NATS, distributed communication, failure handling, Saga, idempotency, transactional outbox, dan JetStream secara bertahap.
> **Environment:** local development only.

---

# 1. Tujuan Pembelajaran

Project ini **bukan ditujukan untuk menghasilkan aplikasi Barber production-ready**.

Project ini adalah laboratory untuk memahami konsekuensi nyata dari arsitektur microservices.

Setelah menyelesaikan seluruh level, developer diharapkan memahami:

* service boundary;
* database ownership;
* synchronous vs asynchronous communication;
* NATS request/reply;
* NATS publish/subscribe;
* queue group;
* timeout;
* retry;
* distributed failure;
* eventual consistency;
* Saga;
* compensating transaction;
* idempotent consumer;
* duplicate message;
* transactional outbox;
* durable messaging;
* JetStream;
* basic observability antar-service.

NestJS memiliki transporter NATS resmi. Untuk RPC-style communication, Nest menggunakan `send()` bersama `@MessagePattern()`, sedangkan event menggunakan `emit()` bersama `@EventPattern()`.

---

# 2. Prinsip Utama Lab

Selama pembelajaran, gunakan aturan berikut.

## 2.1 Jangan membuat semuanya sekaligus

Implementasikan project per level.

Urutan:

```text
Level 0  Local Infrastructure
Level 1  NATS Connectivity
Level 2  Request / Reply
Level 3  Publish / Subscribe
Level 4  Database Ownership
Level 5  Timeout & Failure
Level 6  Queue Group
Level 7  Distributed Payment Workflow
Level 8  Saga & Compensation
Level 9  Idempotency
Level 10 Transactional Outbox
Level 11 JetStream
Level 12 Observability & Chaos Testing
```

Jangan lanjut ke level berikutnya sebelum acceptance criteria level sebelumnya terpenuhi.

---

# 3. Technology Stack

Gunakan:

```text
Runtime
└── Node.js

Language
└── TypeScript

Framework
└── NestJS

Message Broker
└── NATS

Database
└── PostgreSQL

Local Infrastructure
└── Docker Compose

ORM
└── Prisma

API
└── REST

Testing
├── Jest
└── curl / Bruno / Postman
```

Untuk tahap awal **jangan gunakan**:

```text
Kafka
Kubernetes
K3s
Redis
Keycloak
GraphQL
gRPC
Elasticsearch
Temporal
Go services
service mesh
API Gateway product
distributed tracing platform
```

Semua itu dapat ditambahkan setelah fundamental distributed system dipahami.

---

# 4. Arsitektur Target Lab

Pada akhir project:

```text
                           Client
                             │
                             │ HTTP
                             ▼
                    ┌─────────────────┐
                    │   API Gateway   │
                    │     NestJS      │
                    └────────┬────────┘
                             │
                             │ NATS
                             ▼

              ┌─────────────────────────────┐
              │            NATS             │
              └───────┬─────────┬───────────┘
                      │         │
          ┌───────────┘         └─────────────┐
          ▼                                   ▼

┌──────────────────┐                ┌──────────────────┐
│ Barber Service   │                │ Booking Service  │
│ NestJS           │                │ NestJS           │
└────────┬─────────┘                └────────┬─────────┘
         │                                   │
         ▼                                   ▼
    barber_db                            booking_db


              ┌─────────────────────────────┐
              │            NATS             │
              └───────┬─────────┬───────────┘
                      │         │
                      ▼         ▼

             ┌─────────────┐   ┌──────────────────┐
             │ Payment     │   │ Notification     │
             │ Service     │   │ Service          │
             └──────┬──────┘   └──────────────────┘
                    │
                    ▼
               payment_db
```

---

# 5. Domain Sederhana

Sistem memiliki empat domain.

## Barber

Bertanggung jawab atas:

```text
barber
availability
slot reservation
slot release
```

## Booking

Bertanggung jawab atas:

```text
booking lifecycle
booking status
customer booking
```

## Payment

Bertanggung jawab atas:

```text
payment request
payment status
payment simulation
```

Tidak ada real payment gateway.

Gunakan simulator.

## Notification

Bertanggung jawab atas:

```text
booking notification
payment notification
```

Untuk lab cukup:

```typescript
console.log(...)
```

---

# 6. Business Flow

Happy path akhir:

```text
Customer
   │
   │ POST /bookings
   ▼
API Gateway
   │
   ▼
Booking Service
   │
   │ check availability
   ▼
Barber Service
   │
   │ available
   ▼
Booking Service
   │
   │ reserve slot
   ▼
Barber Service
   │
   │ reserved
   ▼
Booking Service
   │
   │ create booking
   │
   │ PENDING_PAYMENT
   ▼
Payment Service
   │
   │ SUCCESS
   ▼
Booking Service
   │
   │ CONFIRMED
   ▼
Notification Service
```

Failure path:

```text
Reserve Slot
     ✓
     │
Create Booking
     ✓
     │
Payment
     ✕
     │
     ▼
Cancel Booking
     │
     ▼
Release Slot
```

Flow tersebut nantinya menjadi latihan Saga.

---

# 7. Local Requirements

Pastikan tersedia:

```bash
node --version
npm --version
docker --version
docker compose version
git --version
```

Direkomendasikan menggunakan Node.js versi LTS yang masih aktif.

Pastikan port berikut belum digunakan:

```text
3000  API Gateway

4222  NATS Client
8222  NATS Monitoring

5433  Barber PostgreSQL
5434  Booking PostgreSQL
5435  Payment PostgreSQL
```

Port PostgreSQL sengaja dibuat berbeda agar ownership database terlihat secara eksplisit.

---

# 8. Repository

Nama repository:

```text
microservices-nats-lab
```

Struktur target:

```text
microservices-nats-lab/
│
├── apps/
│   ├── api-gateway/
│   ├── barber-service/
│   ├── booking-service/
│   ├── payment-service/
│   └── notification-service/
│
├── libs/
│   └── contracts/
│
├── infra/
│   ├── compose.yml
│   └── nats/
│
├── docs/
│   ├── architecture.md
│   ├── subjects.md
│   └── experiments.md
│
├── .env.example
├── package.json
├── nest-cli.json
└── README.md
```

Untuk lab ini gunakan NestJS monorepo.

Nest CLI dapat mengubah project standard menjadi monorepo saat aplikasi tambahan dibuat menggunakan `nest generate app`.

---

# 9. Project Scaffolding

## Step 1 — Create NestJS project

```bash
npx @nestjs/cli new microservices-nats-lab
```

Masuk:

```bash
cd microservices-nats-lab
```

Gunakan:

```text
npm
```

sebagai package manager agar dependency management tidak menjadi materi tambahan.

---

# 10. Generate Applications

Generate API gateway:

```bash
npx nest generate app api-gateway
```

Generate service:

```bash
npx nest generate app barber-service
npx nest generate app booking-service
npx nest generate app payment-service
npx nest generate app notification-service
```

Setelah itu struktur utama akan berada di:

```text
apps/
```

Nest CLI mendukung beberapa application project di dalam satu workspace monorepo.

---

# 11. Generate Shared Contract Library

Jalankan:

```bash
npx nest generate library contracts
```

Library ini **hanya boleh berisi contract**.

Contoh:

```text
libs/contracts/
├── src/
│   ├── subjects/
│   ├── commands/
│   ├── events/
│   ├── responses/
│   └── index.ts
```

Tidak boleh berisi:

```text
repository
database model
business service
domain logic
Prisma service
booking logic
payment logic
```

Nest monorepo memang menyediakan library untuk sharing code antar-project, tetapi dalam lab ini penggunaannya sengaja dibatasi agar business boundary tidak bocor.

---

# 12. Install Dependencies

Install Nest microservices:

```bash
npm install @nestjs/microservices
```

Install NATS client:

```bash
npm install nats
```

Install configuration:

```bash
npm install @nestjs/config
```

Kemudian nanti ketika masuk Level 4:

```bash
npm install prisma @prisma/client
```

Initialize Prisma hanya ketika database mulai digunakan.

---

# 13. Infrastructure Directory

Buat:

```bash
mkdir -p infra/nats
mkdir -p docs
```

Buat:

```text
infra/compose.yml
```

isi:

```yaml
services:

  nats:
    image: nats:latest
    container_name: microservices-lab-nats
    command:
      - "-m"
      - "8222"
    ports:
      - "4222:4222"
      - "8222:8222"
    restart: unless-stopped

  barber-db:
    image: postgres:17
    container_name: microservices-lab-barber-db
    environment:
      POSTGRES_USER: barber
      POSTGRES_PASSWORD: barber
      POSTGRES_DB: barber
    ports:
      - "5433:5432"
    volumes:
      - barber_data:/var/lib/postgresql/data

  booking-db:
    image: postgres:17
    container_name: microservices-lab-booking-db
    environment:
      POSTGRES_USER: booking
      POSTGRES_PASSWORD: booking
      POSTGRES_DB: booking
    ports:
      - "5434:5432"
    volumes:
      - booking_data:/var/lib/postgresql/data

  payment-db:
    image: postgres:17
    container_name: microservices-lab-payment-db
    environment:
      POSTGRES_USER: payment
      POSTGRES_PASSWORD: payment
      POSTGRES_DB: payment
    ports:
      - "5435:5432"
    volumes:
      - payment_data:/var/lib/postgresql/data

volumes:
  barber_data:
  booking_data:
  payment_data:
```

NATS menyediakan Docker image resmi dan menggunakan port `4222` untuk koneksi client. Endpoint monitoring dapat diekspos melalui `8222`.

Docker Compose digunakan agar seluruh dependency lokal dapat didefinisikan dalam satu Compose file dan dijalankan sebagai multi-container application.

---

# 14. Start Infrastructure

Jalankan:

```bash
docker compose -f infra/compose.yml up -d
```

Periksa:

```bash
docker compose -f infra/compose.yml ps
```

Periksa log NATS:

```bash
docker compose -f infra/compose.yml logs nats
```

Buka:

```text
http://localhost:8222
```

untuk melihat monitoring NATS.

---

# 15. Environment Variables

Buat:

```text
.env.example
```

```dotenv
# API
API_PORT=3000

# NATS
NATS_URL=nats://localhost:4222

# Databases
BARBER_DATABASE_URL=postgresql://barber:barber@localhost:5433/barber
BOOKING_DATABASE_URL=postgresql://booking:booking@localhost:5434/booking
PAYMENT_DATABASE_URL=postgresql://payment:payment@localhost:5435/payment
```

Kemudian:

```bash
cp .env.example .env
```

---

# 16. NATS Subject Convention

Gunakan format:

```text
<domain>.<entity>.<action>
```

Contoh command/request:

```text
barber.availability.check
barber.slot.reserve
barber.slot.release

booking.create
booking.get

payment.create
```

Event menggunakan bentuk past tense:

```text
booking.created
booking.confirmed
booking.cancelled

barber.slot.reserved
barber.slot.released

payment.requested
payment.completed
payment.failed
```

Prinsip:

```text
COMMAND
"do something"

EVENT
"something happened"
```

---

# 17. Contracts

Buat:

```text
libs/contracts/src/subjects/subjects.ts
```

```typescript
export const Subjects = {
  BARBER_AVAILABILITY_CHECK: 'barber.availability.check',

  BARBER_SLOT_RESERVE: 'barber.slot.reserve',
  BARBER_SLOT_RELEASE: 'barber.slot.release',

  BOOKING_CREATE: 'booking.create',

  BOOKING_CREATED: 'booking.created',
  BOOKING_CONFIRMED: 'booking.confirmed',
  BOOKING_CANCELLED: 'booking.cancelled',

  PAYMENT_REQUESTED: 'payment.requested',
  PAYMENT_COMPLETED: 'payment.completed',
  PAYMENT_FAILED: 'payment.failed',
} as const;
```

Jangan copy subject string secara manual ke setiap service.

Gunakan contract package.

---

# 18. Message Envelope

Mulai Level 3, semua event menggunakan envelope:

```typescript
export interface EventEnvelope<T> {
  eventId: string;
  eventType: string;
  eventVersion: number;

  occurredAt: string;

  correlationId: string;

  data: T;
}
```

Contoh:

```json
{
  "eventId": "evt-123",
  "eventType": "booking.created",
  "eventVersion": 1,
  "occurredAt": "2026-08-17T10:00:00.000Z",
  "correlationId": "req-123",
  "data": {
    "bookingId": "booking-1",
    "barberId": "barber-1"
  }
}
```

`eventId` nantinya digunakan untuk idempotency.

`correlationId` digunakan untuk tracing flow antar-service.

---

# 19. LEVEL 0 — Local Infrastructure

## Objective

Memastikan dependency dapat hidup secara lokal.

## Requirement

Harus tersedia:

```text
NATS
Barber PostgreSQL
Booking PostgreSQL
Payment PostgreSQL
```

## Test

```bash
docker compose -f infra/compose.yml ps
```

Semua harus:

```text
running
```

## Acceptance Criteria

* [ ] NATS berjalan pada port `4222`.
* [ ] NATS monitoring berjalan pada port `8222`.
* [ ] barber-db berjalan.
* [ ] booking-db berjalan.
* [ ] payment-db berjalan.
* [ ] tidak ada NestJS service yang berjalan di Docker.

---

# 20. LEVEL 1 — NATS Connectivity

## Objective

Membuat dua service pertama:

```text
api-gateway
barber-service
```

Berkomunikasi melalui NATS.

---

## Barber Service

Harus berjalan sebagai Nest microservice menggunakan NATS transporter.

Konsep:

```text
Barber Service
      │
      └── NATS
```

Jangan expose HTTP endpoint.

---

## API Gateway

API Gateway tetap HTTP server.

Tetapi memiliki NATS client.

```text
HTTP Client
     │
     ▼
API Gateway
     │
     ▼
    NATS
     │
     ▼
Barber Service
```

---

## First Subject

Gunakan:

```text
system.ping
```

API:

```http
GET /health/barber
```

Flow:

```text
GET /health/barber

API Gateway
    │
    │ system.ping
    ▼
NATS
    │
    ▼
Barber Service
```

Response:

```json
{
  "service": "barber-service",
  "status": "ok"
}
```

---

## Acceptance Criteria

* [ ] API Gateway berjalan di `localhost:3000`.
* [ ] Barber Service tidak memiliki HTTP port.
* [ ] Gateway dapat mengirim NATS request.
* [ ] Barber Service dapat membalas request.
* [ ] Mematikan NATS menyebabkan komunikasi gagal.
* [ ] Menghidupkan NATS kembali mengembalikan komunikasi.

---

# 21. LEVEL 2 — Request / Reply

NATS mendukung request/reply messaging, dan Nest menyediakan `ClientProxy.send()` untuk pola request-response. Handler service menggunakan `@MessagePattern()`.

## Objective

Implementasikan:

```text
barber.availability.check
```

---

## Seed Data

Tidak perlu database dulu.

Hard-code:

```typescript
[
  {
    id: 'barber-1',
    name: 'John',
  },
  {
    id: 'barber-2',
    name: 'Alex',
  },
]
```

---

## API

```http
GET /barbers/:id/availability?startAt=<timestamp>
```

Gateway mengirim:

```text
barber.availability.check
```

Payload:

```json
{
  "barberId": "barber-1",
  "startAt": "2026-08-20T10:00:00.000Z"
}
```

Response:

```json
{
  "available": true
}
```

---

## Experiment

Tambahkan artificial delay:

```typescript
await sleep(3000);
```

Perhatikan request menunggu response.

---

## Acceptance Criteria

* [ ] Gateway tidak memiliki data barber.
* [ ] Gateway tidak import `BarberService`.
* [ ] Komunikasi hanya melalui NATS.
* [ ] Request menghasilkan response.
* [ ] Payload memiliki TypeScript contract.

---

# 22. LEVEL 3 — Publish / Subscribe

Nest menggunakan `emit()` untuk publishing event dan `@EventPattern()` di consumer.

## Objective

Membedakan:

```text
request/reply
```

dengan:

```text
publish/subscribe
```

---

Tambahkan:

```text
booking-service
notification-service
```

---

## API

```http
POST /bookings
```

Payload:

```json
{
  "customerId": "customer-1",
  "barberId": "barber-1",
  "startAt": "2026-08-20T10:00:00.000Z"
}
```

---

## Flow

```text
API Gateway
    │
    │ booking.create
    ▼
Booking Service
    │
    │ barber.availability.check
    ▼
Barber Service
    │
    │ available
    ▼
Booking Service
    │
    │ create in memory
    │
    │ emit booking.created
    ▼
NATS
    │
    ▼
Notification Service
```

Notification:

```text
[notification-service]

Booking booking-123 created
```

---

## Important

Booking Service **tidak boleh** memanggil Notification Service.

Yang dilakukan Booking Service hanya:

```text
emit booking.created
```

---

## Acceptance Criteria

* [ ] Booking Service dapat membuat booking.
* [ ] Booking Service mengecek barber melalui NATS.
* [ ] `booking.created` dipublish.
* [ ] Notification Service menerima event.
* [ ] Booking Service tidak mengetahui implementasi Notification Service.
* [ ] Notification Service dapat dimatikan tanpa membuat Booking Service gagal membuat booking.

---

# 23. LEVEL 4 — Database Ownership

## Objective

Memindahkan:

```text
barber
booking
```

dari memory menuju database masing-masing.

---

## Ownership

```text
Barber Service
      │
      ▼
  barber_db
```

```text
Booking Service
      │
      ▼
 booking_db
```

Dilarang:

```text
Booking Service
      │
      └──────────────> barber_db
```

Dilarang:

```text
Barber Service
      │
      └──────────────> booking_db
```

---

## Rule

Service hanya mengetahui databasenya sendiri.

Jika Booking membutuhkan Barber:

```text
Booking
   │
   │ NATS
   ▼
Barber
```

bukan:

```text
Booking
   │
   │ SQL
   ▼
barber_db
```

---

## Minimal Barber Schema

```text
Barber

id
name
createdAt
updatedAt
```

---

## Minimal Booking Schema

```text
Booking

id
customerId
barberId
startAt
status
createdAt
updatedAt
```

Status:

```text
PENDING
CONFIRMED
CANCELLED
```

---

## Acceptance Criteria

* [ ] Barber memiliki database sendiri.
* [ ] Booking memiliki database sendiri.
* [ ] credential database berbeda.
* [ ] tidak ada cross-database query.
* [ ] Booking hanya menyimpan `barberId`.
* [ ] Barber tidak memiliki foreign key menuju booking DB.

---

# 24. LEVEL 5 — Timeout & Distributed Failure

Dalam distributed system, remote service dapat down atau tidak merespons. Dokumentasi Nest secara eksplisit merekomendasikan penggunaan timeout agar request tidak menunggu tanpa batas.

## Objective

Mengalami distributed failure secara langsung.

---

## Experiment A

Matikan Barber Service.

```text
API Gateway
     │
     ▼
Booking Service
     │
     ▼
NATS
     │
     X
Barber Service
```

Request booking tidak boleh menggantung selamanya.

---

## Implement

Gunakan timeout untuk:

```text
barber.availability.check
```

Contoh target lab:

```text
1000 ms
```

Response API:

```http
503 Service Unavailable
```

```json
{
  "code": "BARBER_SERVICE_UNAVAILABLE"
}
```

---

## Experiment B

Artificial delay:

```text
Barber Service delay = 3 seconds
Booking timeout      = 1 second
```

Expected:

```text
timeout
```

---

## Experiment C

Restart service.

```bash
CTRL+C
npm run ...
```

Pastikan service dapat reconnect.

---

## Acceptance Criteria

* [ ] timeout tersedia.
* [ ] timeout menghasilkan controlled error.
* [ ] tidak ada request menggantung.
* [ ] error internal NATS tidak dibocorkan ke client.
* [ ] service recovery berhasil setelah restart.

---

# 25. LEVEL 6 — Queue Group

NATS queue groups memungkinkan beberapa subscriber bergabung pada queue yang sama; satu subscriber dalam group dipilih untuk menangani satu message, sehingga mekanisme ini dapat digunakan untuk load distribution.

## Objective

Menjalankan dua Notification Service.

```text
             booking.created
                   │
                   ▼
                  NATS
                   │
             notification
              queue group
              /        \
             /          \
        worker A     worker B
```

---

## Experiment A — Tanpa Queue Group

Jalankan dua Notification Service.

Publish:

```text
booking.created
```

Perhatikan kemungkinan dua subscriber menerima event.

---

## Experiment B — Dengan Queue Group

Gunakan:

```text
notification-workers
```

Expected:

```text
1 event
=
1 notification worker
```

---

## Experiment C

Kirim 20 booking.

Log:

```text
worker A processed ...
worker B processed ...
```

Perhatikan distribusinya.

Queue group tidak menjamin round-robin deterministik; subscriber dalam queue group dipilih untuk menerima message.

---

## Acceptance Criteria

* [ ] dua Notification Service dapat berjalan.
* [ ] keduanya menggunakan queue group sama.
* [ ] satu message hanya diproses satu worker dari queue tersebut.
* [ ] mematikan worker A membuat worker B tetap melayani message.

---

# 26. LEVEL 7 — Payment Workflow

Tambahkan Payment Service.

---

## Payment Database

```text
payment_db
```

Schema:

```text
Payment

id
bookingId
amount
status
createdAt
updatedAt
```

Status:

```text
PENDING
SUCCESS
FAILED
```

---

# 27. Fake Payment Simulator

Jangan gunakan payment gateway sungguhan.

Gunakan environment:

```dotenv
PAYMENT_SUCCESS_RATE=0.7
```

atau endpoint debug:

```http
POST /debug/payments/:id/success
POST /debug/payments/:id/fail
```

---

## Flow

```text
Booking Created
      │
      ▼
payment.requested
      │
      ▼
Payment Service
      │
      ├── payment.completed
      │
      └── payment.failed
```

---

## Booking Status

Ubah menjadi:

```text
PENDING_PAYMENT
CONFIRMED
CANCELLED
```

---

## Acceptance Criteria

* [ ] Payment memiliki database sendiri.
* [ ] Booking tidak mengakses payment DB.
* [ ] Payment tidak mengakses booking DB.
* [ ] payment success menghasilkan event.
* [ ] payment failure menghasilkan event.
* [ ] Booking bereaksi terhadap event.

---

# 28. LEVEL 8 — Saga

## Objective

Menangani business transaction yang melewati beberapa service.

---

## Flow

```text
Create Booking
      │
      ▼
Reserve Barber Slot
      │
      ▼
Request Payment
      │
      ├──────── SUCCESS
      │             │
      │             ▼
      │       Confirm Booking
      │
      └──────── FAILED
                    │
                    ▼
              Cancel Booking
                    │
                    ▼
              Release Slot
```

---

# 29. Barber Slot

Tambahkan:

```text
BarberSlot

id
barberId
startAt
status
bookingId
```

Status:

```text
AVAILABLE
RESERVED
```

---

# 30. Commands

```text
barber.slot.reserve
barber.slot.release
```

Events:

```text
barber.slot.reserved
barber.slot.released
```

---

# 31. Booking Saga State

Tambahkan state:

```text
CREATING
SLOT_RESERVED
PAYMENT_PENDING
CONFIRMED
COMPENSATING
CANCELLED
FAILED
```

---

## Failure Scenario

Simulasikan:

```text
slot reserve       SUCCESS
booking create     SUCCESS
payment            FAILED
```

Expected:

```text
booking cancelled
slot released
```

---

## Rule

Jangan implementasikan framework Saga.

Buat orchestration manual terlebih dahulu agar mekanismenya benar-benar dipahami.

---

## Acceptance Criteria

* [ ] payment success → booking confirmed.
* [ ] payment failure → booking cancelled.
* [ ] payment failure → slot released.
* [ ] compensation memiliki logging.
* [ ] Saga state dapat diperiksa dari database.
* [ ] tidak ada distributed DB transaction.

---

# 32. LEVEL 9 — Idempotency

## Objective

Menangani duplicate message.

---

## Experiment

Publish dua kali:

```text
payment.completed
payment.completed
```

dengan:

```text
eventId = evt-123
```

Expected:

```text
first message:

processed

second message:

ignored
```

---

# 33. Processed Event Table

Pada consumer:

```text
ProcessedEvent

eventId
eventType
processedAt
```

Handler:

```text
receive message
      │
      ▼
event already processed?
      │
   yes│
      └── ignore

      no
      │
      ▼
process
      │
      ▼
save eventId
```

---

## Acceptance Criteria

* [ ] event memiliki unique `eventId`.
* [ ] duplicated event tidak menghasilkan duplicated business action.
* [ ] duplicate tercatat di log.
* [ ] retry tidak menyebabkan duplicate state transition.

---

# 34. LEVEL 10 — Transactional Outbox

## Problem

Naive implementation:

```text
INSERT booking
      │
      ▼
COMMIT
      │
      ▼
CRASH
      X
publish booking.created
```

Result:

```text
booking exists
```

tetapi:

```text
booking.created
```

tidak pernah terpublish.

---

# 35. Outbox Table

Tambahkan:

```text
OutboxEvent

id
eventType
payload
status
createdAt
publishedAt
```

Status:

```text
PENDING
PUBLISHED
FAILED
```

---

## Transaction

Gunakan satu local database transaction:

```text
BEGIN

INSERT booking

INSERT outbox_event

COMMIT
```

Kemudian worker:

```text
Outbox Worker
     │
     ▼
Find PENDING
     │
     ▼
Publish NATS
     │
     ▼
Mark PUBLISHED
```

---

# 36. Failure Experiments

## Experiment A

Crash aplikasi setelah DB commit.

Expected:

```text
outbox event tetap ada
```

Setelah aplikasi hidup:

```text
event dipublish
```

---

## Experiment B

NATS mati.

Create booking.

Expected:

```text
booking       = stored
outbox status = PENDING
```

Hidupkan NATS.

Expected:

```text
outbox worker publishes
status = PUBLISHED
```

---

## Acceptance Criteria

* [ ] business state dan outbox ditulis dalam satu DB transaction.
* [ ] NATS down tidak menghilangkan event.
* [ ] pending message dapat dikirim setelah broker recovery.
* [ ] consumer tetap idempotent.

---

# 37. LEVEL 11 — JetStream

Jangan aktifkan JetStream sebelum sampai level ini.

Core NATS menyediakan messaging dasar, sedangkan JetStream menambahkan persistence dan mekanisme streaming/durable consumption. Dokumentasi NATS menyediakan opsi `-js` untuk mengaktifkan JetStream pada server lokal.

---

# 38. Enable JetStream

Ubah NATS service:

```yaml
nats:
  image: nats:latest
  command:
    - "-js"
    - "-m"
    - "8222"
  ports:
    - "4222:4222"
    - "8222:8222"
  volumes:
    - nats_data:/data
```

Tambahkan:

```yaml
volumes:
  nats_data:
```

---

# 39. Stream

Buat stream untuk:

```text
booking.*
payment.*
barber.slot.*
```

Contoh conceptual stream:

```text
BARBER_PLATFORM_EVENTS
```

subjects:

```text
booking.*
payment.*
barber.slot.*
```

---

# 40. Durable Consumer Experiment

Scenario:

```text
Notification Service DOWN

booking.created
booking.created
booking.created

Notification Service UP
```

Dengan Core NATS, subscriber yang offline tidak secara otomatis memperoleh event lama. JetStream memberikan persistence dan durable consumption untuk skenario tersebut.

Expected setelah JetStream:

```text
notification consumer
      │
      ▼
process pending events
```

---

## Concepts yang Harus Dipahami

Jangan sekadar membuat config.

Pahami:

```text
stream
consumer
durable consumer
ack
nak
redelivery
retention
max age
delivery attempt
```

---

## Acceptance Criteria

* [ ] JetStream aktif.
* [ ] stream dapat dibuat.
* [ ] event tersimpan.
* [ ] consumer offline dapat menerima event setelah hidup kembali.
* [ ] ACK digunakan.
* [ ] gagal ACK menghasilkan redelivery.
* [ ] idempotency tetap bekerja saat redelivery terjadi.

---

# 41. LEVEL 12 — Observability

Setelah distributed workflow berjalan, tambahkan structured log.

Minimal format:

```json
{
  "timestamp": "...",
  "level": "info",
  "service": "booking-service",
  "correlationId": "req-123",
  "eventId": "evt-123",
  "subject": "payment.completed",
  "message": "Payment completed"
}
```

---

# 42. Correlation ID

Request:

```text
HTTP
  │
  │ correlationId=req-123
  ▼
Gateway
  │
  ▼
Booking
  │
  ▼
Barber
  │
  ▼
Payment
```

Semua log harus membawa:

```text
req-123
```

Dengan begitu satu distributed workflow dapat ditelusuri melalui log.

---

# 43. Chaos Test

Setelah seluruh sistem selesai, jangan hanya melakukan happy-path testing.

Jalankan eksperimen berikut.

## Test 1

Matikan NATS.

```bash
docker stop microservices-lab-nats
```

Create booking.

Catat behavior.

---

## Test 2

Matikan Barber Service.

Create booking.

Expected:

```text
controlled timeout
```

---

## Test 3

Matikan Payment Service.

Expected:

```text
booking tidak langsung confirmed
```

---

## Test 4

Matikan Notification Service.

Create booking.

Pastikan core transaction tidak rusak.

---

## Test 5

Duplicate:

```text
payment.completed
```

Expected:

```text
only processed once
```

---

## Test 6

Delay Barber response:

```text
5 seconds
```

sementara client timeout:

```text
1 second
```

Periksa state akhir.

---

## Test 7

NATS down ketika outbox publish.

Expected:

```text
PENDING
```

kemudian setelah NATS hidup:

```text
PUBLISHED
```

---

## Test 8

Consumer menerima event tetapi crash sebelum ACK.

Dengan JetStream:

```text
event should be redelivered
```

Consumer harus tetap idempotent.

---

# 44. Commands Development

Gunakan terminal terpisah.

## Terminal 1

Infrastructure:

```bash
docker compose -f infra/compose.yml up
```

## Terminal 2

Gateway:

```bash
npx nest start api-gateway --watch
```

## Terminal 3

Barber:

```bash
npx nest start barber-service --watch
```

## Terminal 4

Booking:

```bash
npx nest start booking-service --watch
```

## Terminal 5

Payment:

```bash
npx nest start payment-service --watch
```

## Terminal 6

Notification:

```bash
npx nest start notification-service --watch
```

Nest CLI menerima nama project untuk menjalankan application tertentu di workspace monorepo.

---

# 45. Optional npm Scripts

Tambahkan agar lebih nyaman:

```json
{
  "scripts": {
    "dev:gateway": "nest start api-gateway --watch",
    "dev:barber": "nest start barber-service --watch",
    "dev:booking": "nest start booking-service --watch",
    "dev:payment": "nest start payment-service --watch",
    "dev:notification": "nest start notification-service --watch",

    "infra:up": "docker compose -f infra/compose.yml up -d",
    "infra:down": "docker compose -f infra/compose.yml down",
    "infra:logs": "docker compose -f infra/compose.yml logs -f"
  }
}
```

Sehingga:

```bash
npm run infra:up

npm run dev:gateway
npm run dev:barber
npm run dev:booking
```

---

# 46. Strict Architecture Rules

Rules berikut berlaku sepanjang lab.

## Rule 1 — No Shared Database

Dilarang:

```text
Booking ──SQL──> Barber DB
```

---

## Rule 2 — No Cross-Service Code Import

Dilarang:

```typescript
import { BarberService }
  from '../../barber-service/...';
```

Service berkomunikasi melalui contract.

---

## Rule 3 — Shared Library Tidak Boleh Mengandung Business Logic

Allowed:

```text
DTO
event contract
subject names
shared primitives
```

Forbidden:

```text
BookingService
PaymentService
BarberRepository
Prisma models
domain rules
```

---

## Rule 4 — Event Name Harus Past Tense

Benar:

```text
booking.created
payment.completed
slot.reserved
```

Salah:

```text
create.booking
complete.payment
```

Untuk command:

```text
booking.create
payment.process
```

masih valid.

---

## Rule 5 — Jangan Mengandalkan Message Ordering Tanpa Mendesainnya

Queue groups mendistribusikan message ke subscriber di group dan tidak menjamin dua message berurutan akan selalu diberikan kepada instance consumer yang sama.

Karena itu business logic tidak boleh secara naif berasumsi:

```text
message A pasti diproses oleh worker yang sama dengan B
```

---

## Rule 6 — Consumer Harus Aman Terhadap Duplicate

Setelah Level 9:

```text
all important consumers
must be idempotent
```

---

## Rule 7 — Tidak Semua Komunikasi Harus Async

Gunakan request/reply ketika caller memang membutuhkan jawaban segera.

Contoh:

```text
barber availability check
```

Gunakan event ketika producer hanya menyatakan bahwa sesuatu sudah terjadi.

Contoh:

```text
booking.created
```

---

# 47. Testing Matrix

| Scenario                     | Expected               |
| ---------------------------- | ---------------------- |
| Barber tersedia              | Booking lanjut         |
| Barber unavailable           | Booking rejected       |
| Barber service down          | Timeout/503            |
| NATS down                    | Controlled failure     |
| Booking created              | Notification event     |
| Notification down            | Booking tetap berhasil |
| Payment success              | Booking confirmed      |
| Payment fail                 | Booking cancelled      |
| Payment fail setelah reserve | Slot released          |
| Duplicate payment event      | Diproses sekali        |
| Outbox publish gagal         | Tetap PENDING          |
| Broker recovery              | Outbox republish       |
| JetStream consumer down      | Event tetap tersedia   |
| Consumer crash before ACK    | Redelivery             |

---

# 48. Milestone Definition of Done

## Milestone A — Messaging Fundamental

Selesai setelah Level 3.

Harus mampu menjelaskan:

```text
request/reply
vs
pub/sub
```

tanpa melihat dokumentasi.

---

## Milestone B — Microservice Boundary

Selesai setelah Level 4.

Harus mampu menjelaskan mengapa:

```text
service-owned database
```

lebih penting daripada sekadar memiliki banyak repository/service.

---

## Milestone C — Distributed Failure

Selesai setelah Level 6.

Harus memahami:

```text
timeout
network failure
service unavailable
queue group
horizontal consumers
```

---

## Milestone D — Distributed Transaction

Selesai setelah Level 8.

Harus mampu menjelaskan:

```text
Saga
compensation
eventual consistency
```

dan kapan **tidak perlu** menggunakan Saga.

---

## Milestone E — Reliable Messaging

Selesai setelah Level 10.

Harus memahami:

```text
duplicate
idempotency
transactional outbox
```

---

## Milestone F — Durable Event System

Selesai setelah Level 11.

Harus memahami perbedaan:

```text
Core NATS
vs
JetStream
```

---

# 49. Dokumentasi Eksperimen

Setiap level wajib dicatat di:

```text
docs/experiments.md
```

Format:

```markdown
## Experiment

### Hypothesis

Apa yang saya prediksi terjadi?

### Setup

Service apa yang berjalan?

### Action

Apa yang saya lakukan?

### Result

Apa yang benar-benar terjadi?

### Explanation

Mengapa hasil tersebut terjadi?

### Lesson Learned

Apa implikasinya terhadap desain distributed system?
```

Tujuan utamanya bukan membuat code sebanyak mungkin.

Tujuannya memahami:

```text
WHY
```

di balik behavior sistem.

---

# 50. Commit Strategy

Buat commit per level.

Contoh:

```text
chore: scaffold local microservices lab

feat: connect barber service through nats

feat: implement barber availability request reply

feat: publish booking created event

feat: isolate barber and booking databases

feat: implement service timeout handling

feat: add notification queue group

feat: implement payment workflow

feat: implement booking saga compensation

feat: add idempotent event processing

feat: implement transactional outbox

feat: migrate durable events to jetstream

feat: add correlation logging and chaos tests
```

Jangan membuat satu commit besar di akhir.

---

# 51. Branch Strategy

Untuk lab pribadi cukup:

```text
main
```

Kemudian feature branch per milestone jika ingin melatih Git workflow:

```text
lab/messaging
lab/database-boundary
lab/failure
lab/saga
lab/outbox
lab/jetstream
```

Tidak perlu membuat Git workflow rumit.

---

# 52. Jangan Lakukan Ini

Hindari:

```text
microservice per database table
```

seperti:

```text
customer-service
customer-address-service
customer-phone-service
category-service
item-service
modifier-service
```

Itu tidak mengajarkan service boundary yang benar.

---

Hindari:

```text
shared-db
```

---

Hindari:

```text
shared business logic
```

---

Hindari langsung:

```text
Kafka
Kubernetes
service mesh
Grafana stack
Keycloak
Temporal
```

---

Hindari membuat:

```text
retry everywhere
```

sebelum memahami konsekuensi duplicate execution.

---

Hindari menganggap:

```text
message sent
=
business action executed exactly once
```

---

# 53. End-State Architecture

Setelah seluruh lab:

```text
                              HTTP
                               │
                               ▼
                       ┌──────────────┐
                       │ API Gateway  │
                       └──────┬───────┘
                              │
                              │ NATS
                              ▼
                    ┌───────────────────┐
                    │ NATS / JetStream  │
                    └─┬─────┬─────┬────┘
                      │     │     │
           ┌──────────┘     │     └─────────────┐
           │                │                   │
           ▼                ▼                   ▼

   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
   │    Barber    │   │   Booking    │   │   Payment    │
   │              │   │              │   │              │
   │ availability │   │ Saga         │   │ simulator    │
   │ reservation  │   │ Outbox       │   │ Outbox       │
   └──────┬───────┘   └──────┬───────┘   └──────┬───────┘
          │                  │                  │
          ▼                  ▼                  ▼
      barber_db          booking_db         payment_db

                              │
                              │ events
                              ▼

                       ┌──────────────┐
                       │ Notification │
                       │ Queue Group  │
                       └──────────────┘
```

---

# 54. Final Learning Questions

Project belum dianggap selesai sebelum developer mampu menjawab pertanyaan berikut tanpa sekadar menghafal definisi.

### Architecture

1. Mengapa Booking Service tidak boleh membaca Barber DB?

2. Mengapa memiliki lima NestJS application belum otomatis berarti arsitekturnya microservices yang baik?

3. Kapan dua domain sebaiknya tetap menjadi satu service?

---

### Messaging

4. Apa perbedaan:

```text
send()
```

dan:

```text
emit()
```

?

5. Kapan menggunakan request/reply?

6. Kapan menggunakan pub/sub?

7. Apa fungsi queue group?

---

### Failure

8. Apa yang terjadi ketika:

```text
Booking → Barber
```

tetapi Barber mati?

9. Mengapa retry bisa berbahaya?

10. Apa yang terjadi jika message diproses dua kali?

---

### Consistency

11. Mengapa database transaction biasa tidak dapat me-rollback perubahan pada tiga database service independen?

12. Apa fungsi Saga?

13. Apa itu compensating transaction?

14. Apa yang dimaksud eventual consistency?

---

### Reliability

15. Apa masalah dari:

```text
DB COMMIT
↓
publish event
```

?

16. Bagaimana transactional outbox memperbaikinya?

17. Mengapa outbox tetap membutuhkan idempotent consumer?

---

### NATS

18. Apa perbedaan Core NATS dan JetStream?

19. Mengapa tidak semua event harus langsung menggunakan JetStream?

20. Apa yang terjadi jika Core NATS subscriber sedang offline?

21. Mengapa durable consumer berguna?

---

# 55. Success Criteria

Lab dianggap selesai ketika sistem dapat menghadapi skenario berikut:

```text
NATS mati
service mati
service lambat
consumer duplicate
message duplicate
payment gagal
consumer restart
broker restart
publisher crash
```

tanpa:

```text
silent data corruption
duplicate business action
unbounded waiting
cross-service database access
```

Target akhirnya bukan:

> "Saya bisa menggunakan NATS."

Target akhirnya:

> **"Saya memahami mengapa distributed system gagal, bagaimana kegagalan tersebut terlihat, dan pattern apa yang tepat untuk mengatasinya."**

Jika pemahaman itu sudah terbentuk, baru arsitektur yang sama layak dibawa ke prototype Barber Platform sesungguhnya.
