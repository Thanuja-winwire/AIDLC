package com.warranty.platform;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ServiceLifecycleTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;

    private String auth(String t) {
        return "Bearer " + t;
    }

    private String body(Object o) throws Exception {
        return mapper.writeValueAsString(o);
    }

    private String login(String email, String pw) throws Exception {
        return mapper.readTree(mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("email", email, "password", pw)))).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString()).get("token").asText();
    }

    private long id(String json) throws Exception {
        return mapper.readTree(json).get("id").asLong();
    }

    @Test
    void fullLifecycleWithPartsNotesAndHistory() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("name", "Cust", "email", "life-cust@example.com", "password", "password1"))))
                .andExpect(status().isCreated());
        String cust = login("life-cust@example.com", "password1");
        String admin = login("admin@example.com", "ChangeMe123!");

        String techJson = mvc.perform(post("/api/users").header("Authorization", auth(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("name", "Tom Tech", "email", "life-tech@example.com", "password", "password1"))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long techId = id(techJson);
        String tech = login("life-tech@example.com", "password1");

        String productJson = mvc.perform(post("/api/products").header("Authorization", auth(cust))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("name", "Fridge", "model", "F-1", "serialNumber", "SN-LIFE-1",
                                "purchaseDate", LocalDate.now().minusMonths(2).toString(), "warrantyMonths", 12))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.warrantyState").value("ACTIVE"))
                .andReturn().getResponse().getContentAsString();
        long productId = id(productJson);

        // duplicate serial (case-insensitive) is rejected
        mvc.perform(post("/api/products").header("Authorization", auth(cust)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("name", "Other", "model", "F-2", "serialNumber", " sn-life-1 ",
                        "purchaseDate", LocalDate.now().toString(), "warrantyMonths", 6))))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("DUPLICATE_SERIAL"));

        String reqJson = mvc.perform(post("/api/service-requests").header("Authorization", auth(cust))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("productId", productId, "issueDescription", "Does not cool anymore", "priority", "HIGH"))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.inWarranty").value(true)).andReturn().getResponse().getContentAsString();
        long reqId = id(reqJson);
        String base = "/api/service-requests/" + reqId;

        // out-of-order transitions are rejected
        mvc.perform(post(base + "/schedule").header("Authorization", auth(admin)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("scheduledAt", Instant.now().plus(2, ChronoUnit.DAYS).toString()))))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("INVALID_TRANSITION"));

        mvc.perform(post(base + "/assign").header("Authorization", auth(admin)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("technicianId", techId))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ASSIGNED"));

        // past date rejected
        mvc.perform(post(base + "/schedule").header("Authorization", auth(admin)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("scheduledAt", Instant.now().minus(1, ChronoUnit.DAYS).toString()))))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.scheduledAt").exists());

        mvc.perform(post(base + "/schedule").header("Authorization", auth(admin)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("scheduledAt", Instant.now().plus(2, ChronoUnit.DAYS).toString()))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("SCHEDULED"));

        mvc.perform(get("/api/service-requests").header("Authorization", auth(tech)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(1));

        mvc.perform(post(base + "/start").header("Authorization", auth(tech)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("IN_PROGRESS"));

        mvc.perform(post(base + "/parts").header("Authorization", auth(tech)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("partName", "Compressor", "partNumber", "C-9", "quantity", 1, "unitCost", 120.50))))
                .andExpect(status().isCreated());
        mvc.perform(post(base + "/notes").header("Authorization", auth(tech)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("text", "Replaced the compressor"))))
                .andExpect(status().isCreated());

        mvc.perform(post(base + "/complete").header("Authorization", auth(tech)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("completionSummary", "All good"))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("COMPLETED"));

        // locked after completion
        mvc.perform(post(base + "/notes").header("Authorization", auth(admin)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("text", "Too late"))))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("REQUEST_LOCKED"));

        // history: SUBMITTED, ASSIGNED, SCHEDULED, IN_PROGRESS, COMPLETED + part + note = 7
        mvc.perform(get("/api/products/" + productId + "/history").header("Authorization", auth(cust)))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].entries.length()").value(7));
        mvc.perform(get("/api/history/me").header("Authorization", auth(cust)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));

        // product with requests cannot be deleted
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/products/" + productId)
                .header("Authorization", auth(cust)))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("HAS_SERVICE_REQUESTS"));
    }

    @Test
    void customerCannotSeeAnotherCustomersProduct() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("name", "A", "email", "iso-a@example.com", "password", "password1")))).andExpect(status().isCreated());
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("name", "B", "email", "iso-b@example.com", "password", "password1")))).andExpect(status().isCreated());
        String a = login("iso-a@example.com", "password1");
        String b = login("iso-b@example.com", "password1");
        long pid = id(mvc.perform(post("/api/products").header("Authorization", auth(a)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("name", "TV", "model", "T", "serialNumber", "X1",
                        "purchaseDate", LocalDate.now().toString(), "warrantyMonths", 24))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString());
        mvc.perform(get("/api/products/" + pid).header("Authorization", auth(b))).andExpect(status().isNotFound());
    }
}
