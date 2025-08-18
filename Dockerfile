FROM node:20-alpine

ENV TZ="Europe/Zurich"

RUN mkdir -p /currybo
WORKDIR /currybo

# RUN apk add py3-pip curl wget
# RUN wget $( curl https://currybo.ethz.ch/api/lib -s )
# RUN python3 -m venv venv
# ENV PATH="/currybo/venv/bin:$PATH"
# RUN source venv/bin/activate ; pip install /currybo/currybo.whl

COPY package.json .
COPY package-lock.json .
RUN npm install --legacy-peer-deps --fetch-timeout=600000

COPY . .
RUN npx prisma generate
RUN npm run build

EXPOSE 3000

CMD ["sh", "entrypoint.sh"]
