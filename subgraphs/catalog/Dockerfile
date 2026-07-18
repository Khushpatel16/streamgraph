# syntax=docker/dockerfile:1

# ---- build stage: Gradle + JDK 17 (no local wrapper needed) ----------------
FROM gradle:8.10.2-jdk17 AS build
WORKDIR /app
COPY settings.gradle.kts build.gradle.kts gradle.properties ./
# Warm the dependency cache (best-effort; ignore failure when no sources yet).
RUN gradle --no-daemon dependencies > /dev/null 2>&1 || true
COPY src ./src
RUN gradle --no-daemon clean bootJar

# ---- runtime stage: slim JRE ----------------------------------------------
FROM eclipse-temurin:17-jre AS runtime
WORKDIR /app
RUN useradd -r -u 1001 appuser
COPY --from=build /app/build/libs/*.jar app.jar
USER appuser
EXPOSE 8081
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75"
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
