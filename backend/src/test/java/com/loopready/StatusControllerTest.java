package com.loopready;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.loopready.api.StatusController;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

/** Fast slice test: only the web layer, no database. */
@WebMvcTest(StatusController.class)
@TestPropertySource(properties = "spring.application.name=loopready-backend")
class StatusControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void statusReturnsUp() throws Exception {
        mockMvc.perform(get("/api/v1/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.service").value("loopready-backend"))
                .andExpect(jsonPath("$.status").value("UP"));
    }
}
