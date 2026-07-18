import org.jetbrains.kotlin.gradle.tasks.KotlinCompile

plugins {
    id("org.springframework.boot") version "3.3.5"
    id("io.spring.dependency-management") version "1.1.6"
    kotlin("jvm") version "1.9.25"
    kotlin("plugin.spring") version "1.9.25"
}

group = "com.streamgraph"
version = "1.0.0"

repositories { mavenCentral() }

// Compile to Java 17 bytecode using whichever JDK runs Gradle (local JDK 20 or
// the gradle:*-jdk17 Docker image) — no toolchain auto-provisioning required.
java {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
}

// DGS 9.x is the last line with graphql-dgs-spring-boot-starter artifact names.
// DGS 10+ renamed starters to dgs-starter / graphql-dgs-spring-graphql-starter.
val dgsVersion = "9.2.2"

dependencyManagement {
    imports {
        mavenBom("com.netflix.graphql.dgs:graphql-dgs-platform-dependencies:$dgsVersion")
    }
}

dependencies {
    // Core DGS (Apollo Federation support is built in) + WebSocket subscriptions.
    implementation("com.netflix.graphql.dgs:graphql-dgs-spring-boot-starter")
    implementation("com.netflix.graphql.dgs:graphql-dgs-subscriptions-websockets-autoconfigure")
    implementation("org.springframework.boot:spring-boot-starter-websocket")

    // Observability: Actuator + Prometheus metrics (see ops panel).
    implementation("org.springframework.boot:spring-boot-starter-actuator")
    implementation("io.micrometer:micrometer-registry-prometheus")

    implementation("com.fasterxml.jackson.module:jackson-module-kotlin")
    implementation("org.jetbrains.kotlin:kotlin-reflect")
    implementation("io.projectreactor:reactor-core")

    testImplementation("org.springframework.boot:spring-boot-starter-test")
}

tasks.withType<KotlinCompile> {
    kotlinOptions {
        freeCompilerArgs = listOf("-Xjsr305=strict")
        jvmTarget = "17"
    }
}

tasks.withType<Test> { useJUnitPlatform() }

// Only produce the executable Spring Boot jar (skip the -plain.jar) so the
// Docker image's `COPY build/libs/*.jar` is unambiguous.
tasks.named<Jar>("jar") { enabled = false }
