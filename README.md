# Express.js ბექენდ პროექტი

## გაშვება

```bash
npm install
npm start
```

სერვერი გაეშვება `http://localhost:3001` მისამართზე.
გაშვებამდე გარემოში უნდა იყოს განსაზღვრული `MONGO_URI` და საიდუმლო `JWT_SECRET`.
MongoDB Atlas-ის გამოყენებისას სერვერის IP უნდა იყოს დაშვებული Atlas Network Access-ში.
Admin ანგარიშის ავტომატური შექმნისთვის განსაზღვრე `ADMIN_PASSWORD` (უნიკალური, მინიმუმ 12 და მაქსიმუმ 72 ბაიტი); ცნობილი default პაროლი არ გამოიყენება. DB-სთან დაკავშირებისას შეიქმნება `admin` username-ით და `admin@local.dev` email-ით; თუ შესაბამისი ჩანაწერი არსებობს, seed განაახლებს მის პაროლის hash-სა და admin როლს. თუ username და email სხვადასხვა ანგარიშს ეკუთვნის, bootstrap შეცდომას დაალოგავს და ანგარიშებს არ შეცვლის.

## პროექტის სტრუქტურა

- `index.js` — Express აპის აწყობა, middleware-ები, route-ების მიბმა და MongoDB კავშირი.
- `models/` — MongoDB მოდელები (`User`, `AuthUser`, `Task`, `Project`).
- `routes/` — auth, admin, users, tasks და projects API მარშრუტები.
- `middleware/` — JWT ავტორიზაცია, admin უფლებისა და DB კავშირის შემოწმება.
- `services/adminSeed.js` — admin ანგარიშის შექმნა/განახლება DB კავშირისას.
- `utils/auth.js` — JWT token-ის შექმნა და მომხმარებლის უსაფრთხო response ფორმატი.

## API მარშრუტები

- `POST /api/auth/register` — რეგისტრაცია (`email`, `password`; სურვილისამებრ `name`, `username`; პაროლი 8-72 ბაიტი); აბრუნებს `token`-სა და მომხმარებელს.
- `POST /api/auth/login` — ავტორიზაცია (`email`, `username` ან `login`, და `password`); აბრუნებს `token`-სა და მომხმარებელს.
- `GET /api/admin/users` — დარეგისტრირებული მომხმარებლების სია, მხოლოდ admin-ისთვის.
- `/api/auth`-ის გარდა ყველა `/api` მარშრუტი საჭიროებს `Authorization: Bearer <token>` ჰედერს.
- Admin-only მარშრუტი არ-admin ანგარიშისთვის აბრუნებს `403`-ს; DB-ის მიუწვდომლობისას auth/admin მარშრუტები აბრუნებს `503`-ს.
- `GET /` — აბრუნებს სერვერის სტატუსის ტექსტს.
- `GET /about` — აბრუნებს სერვერის შესახებ ტექსტს.
- `GET /user` — აბრუნებს მომხმარებლის მონაცემებს.
- `GET /api/users` — აბრუნებს მომხმარებლების მასივს.
- `GET /api/users/:id` — აბრუნებს კონკრეტულ მომხმარებლს ID-ის მიხედვით.
- `POST /api/users` — ქმნის ახალ მომხმარებელს (`name`, `age`, `position`).
- `PUT /api/users/:id` — სრულად ანაცვლებს მომხმარებლის ველებს.
- `PATCH /api/users/:id` — ნაწილობრივ ანახლებს მომხმარებლის ველებს.
- `DELETE /api/users/:id` — შლის კონკრეტულ მომხმარებელს ID-ის მიხედვით.
- `GET /api/tasks` — აბრუნებს დავალებების მასივს.
- `GET /api/tasks/:id` — აბრუნებს კონკრეტულ დავალებას ID-ის მიხედვით.
- `POST /api/tasks` — ქმნის ახალ დავალებას (`title`, `description`, `completed`).
- `PUT /api/tasks/:id` — სრულად ანაცვლებს დავალების ველებს.
- `PATCH /api/tasks/:id` — ნაწილობრივ ანახლებს დავალების ველებს.
- `DELETE /api/tasks/:id` — შლის კონკრეტულ დავალებას ID-ის მიხედვით.
- `GET /api/projects` — აბრუნებს პროექტების მასივს.
- `GET /api/projects/:id` — აბრუნებს კონკრეტულ პროექტს ID-ის მიხედვით.
- `POST /api/projects` — ქმნის ახალ პროექტს (სავალდებულო ველები: `name`, `description`).
- `PUT /api/projects/:id` — სრულად ანაცვლებს პროექტის `name` და `description` ველებს.
- `PATCH /api/projects/:id` — ნაწილობრივ ანახლებს პროექტის მითითებულ ველებს.
- `DELETE /api/projects/:id` — შლის კონკრეტულ პროექტს ID-ის მიხედვით.

მონაცემები ინახება ოპერატიულ მეხსიერებაში და სერვერის გადატვირთვისას საწყის მდგომარეობას უბრუნდება.