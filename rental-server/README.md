# RentSpace BD server

Node.js, Express 5, MongoDB, Mongoose, JWT, bcrypt, Cloudinary.

```bash
npm install
cp .env.example .env     # then fill in the values
npm run dev              # http://localhost:8000/api/health
npm start                # production
npm test                 # needs a local MongoDB, or set TEST_MONGODB_URI (name must end in _test)
```

See `../docs/API.md` for all endpoints.
