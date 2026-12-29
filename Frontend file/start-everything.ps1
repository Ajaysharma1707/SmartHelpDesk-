# start-everything.ps1
echo "Starting Database and Message Broker via Docker Compose..."
cd ..\backend
docker-compose up -d
cd "..\Frontend file"

echo "Waiting for services to initialize..."
Start-Sleep -Seconds 15

# Build the backend parent and submodules
echo "Compiling Spring Boot Microservices..."
cd ..\backend
mvn clean install -DskipTests
cd "..\Frontend file"

# Start each service in a new window
echo "Starting Service Registry (Eureka)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ..\backend\service-registry; mvn spring-boot:run"

echo "Waiting for Eureka..."
Start-Sleep -Seconds 10

echo "Starting API Gateway..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ..\backend\api-gateway; mvn spring-boot:run"

echo "Starting Auth Service..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ..\backend\auth-service; mvn spring-boot:run"

echo "Starting User Service..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ..\backend\user-service; mvn spring-boot:run"

echo "Starting Frontend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"

echo "All services initiated! Watch the individual windows for logs."
