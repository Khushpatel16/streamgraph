package com.streamgraph.profiles

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.context.properties.ConfigurationPropertiesScan
import org.springframework.boot.runApplication

@SpringBootApplication
@ConfigurationPropertiesScan
class ProfilesApplication

fun main(args: Array<String>) {
    runApplication<ProfilesApplication>(*args)
}
