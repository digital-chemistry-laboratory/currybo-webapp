FROM node:20-alpine

ENV TZ="Europe/Zurich"

RUN mkdir -p /currybo
WORKDIR /currybo

COPY package.json .
COPY package-lock.json .
RUN npm install --legacy-peer-deps --fetch-timeout=600000

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["sh", "entrypoint.sh"]
