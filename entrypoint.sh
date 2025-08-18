#!/bin/bash

# source /currybo/venv/bin/activate
npx prisma migrate deploy
npm run start
