FROM python:3.13

ENV TZ="Europe/Zurich"
ARG CACHEBUST=1

RUN mkdir -p /currybo
WORKDIR /currybo

ENV NODE_VERSION=v20.15.0
RUN curl -fsSL https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-linux-x64.tar.gz -o node.tar.gz
RUN tar -xzvf node.tar.gz && rm node.tar.gz
ENV PATH="$PATH:/currybo/node-${NODE_VERSION}-linux-x64/bin"

RUN apt install -y curl wget
RUN python3 -m venv venv
ENV PATH="/currybo/venv/bin:$PATH"
RUN source venv/bin/activate ; pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
ARG CACHEBUST=1
RUN wget $( curl https://currybo.ethz.ch/api/lib -s )
RUN source venv/bin/activate ; pip install /currybo/currybo*.whl

COPY package.json .
COPY package-lock.json .
RUN npm install --legacy-peer-deps --fetch-timeout=600000

COPY . .
RUN npx prisma generate
RUN npm run build

EXPOSE 3000

CMD ["sh", "entrypoint.sh"]
