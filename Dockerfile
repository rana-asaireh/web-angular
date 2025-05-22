FROM node:14.15-buster AS build-stage

WORKDIR /app

COPY package.json /app/

RUN npm install
RUN npm install -g @angular/cli

ENV PATH="./node_modules/.bin:$PATH"

COPY . .

RUN npm run lint
#RUN npm run test
RUN npm run buildProd

# production
FROM nginx:1.15 AS production

COPY nginx/nginx.conf /etc/nginx/nginx.conf
COPY nginx/robots.txt.template usr/share/nginx/html

RUN echo "deb http://archive.debian.org/debian stretch main contrib non-free" > /etc/apt/sources.list
RUN echo 'Acquire::Check-Valid-Until "false";' > /etc/apt/apt.conf.d/99no-check-valid-until
RUN apt-get update -qq  &&\
    apt-get install -y --allow-unauthenticated gettext

COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY --from=build-stage /app/parsed-dictionary.json /usr/share/nginx/html
