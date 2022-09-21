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

RUN apt-get update -qq  &&\
    apt-get install -y gettext

COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY --from=build-stage /app/parsed-dictionary.json /usr/share/nginx/html
COPY --from=build-stage /app/src/assets/dist/en.json /usr/share/nginx/html/assets/dist
COPY --from=build-stage /app/src/assets/dist/ar.json /usr/share/nginx/html/assets/dist
