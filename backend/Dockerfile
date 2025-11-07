# 1. Usar una imagen base oficial de Node.js
# (Usamos la versión 18, que es estable)
FROM node:18-alpine

# 2. Establecer el directorio de trabajo dentro del contenedor
WORKDIR /app

# 3. Copiar package.json y package-lock.json
# (Lo hacemos separado para aprovechar el caché de Docker)
COPY package*.json ./

# 4. Instalar las dependencias del proyecto
RUN npm install

# 5. Copiar todo el resto del código fuente
COPY . .

# 6. Compilar el código TypeScript a JavaScript
# (El resultado irá a la carpeta /dist, según tsconfig.json)
RUN npm run build

# 7. Exponer el puerto que usará nuestra app
EXPOSE 5002

# 8. El comando para iniciar la aplicación (corriendo el JS compilado)
CMD ["node", "dist/server.js"]