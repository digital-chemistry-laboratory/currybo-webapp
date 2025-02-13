FROM node:21-alpine

ENV TZ="Europe/Zurich"

RUN mkdir -p /currybo
WORKDIR /currybo

COPY package.json .
COPY package-lock.json .
RUN npm config set timeout 600000 && npm install

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["sh", "entrypoint.sh"]
