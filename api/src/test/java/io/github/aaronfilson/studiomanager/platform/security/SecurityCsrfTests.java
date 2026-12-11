package io.github.aaronfilson.studiomanager.platform.security;

import static org.assertj.core.api.Assertions.assertThat;

import com.jayway.jsonpath.JsonPath;
import io.github.aaronfilson.studiomanager.IntegrationTest;
import io.github.aaronfilson.studiomanager.TestUser;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/**
 * Verifies CSRF protection remains active on cookie-bearing state-changing requests lacking an
 * explicit {@code Authorization: Bearer} token, while stateless Bearer calls and cookie-less {@code
 * 401} OAuth discovery probes work unimpeded.
 */
@IntegrationTest
class SecurityCsrfTests {

  @Autowired MockMvcTester mvc;

  private final TestUser owner = TestUser.named("Olive");

  @Test
  void blocksCookieBearingPostWithoutBearerWhileAllowingBearerAndCookieless401Challenge()
      throws Exception {
    String createBody =
        """
        {"name": "CSRF Guard Clay", "unitSystem": "US_CUSTOMARY", "timeZone": "America/Chicago", "country": "US"}
        """;

    // 1. Cookie-bearing POST without Authorization: Bearer (and without CSRF token) -> 403
    assertThat(
            mvc.post()
                .uri("/api/v1/studios")
                .cookie(new Cookie("SESSION", "ambient-browser-cookie"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(createBody))
        .hasStatus(HttpStatus.FORBIDDEN);

    // 2. Cookie-less unauthenticated POST -> 401 Unauthorized (preserving OAuth / MCP discovery)
    assertThat(
            mvc.post()
                .uri("/api/v1/studios")
                .contentType(MediaType.APPLICATION_JSON)
                .content(createBody))
        .hasStatus(HttpStatus.UNAUTHORIZED);

    // 3. Authenticated Bearer token request succeeds even when unrelated domain cookies are present
    MvcTestResult created =
        mvc.post()
            .uri("/api/v1/studios")
            .with(owner.token())
            .contentType(MediaType.APPLICATION_JSON)
            .content(createBody)
            .exchange();
    assertThat(created).hasStatus(HttpStatus.CREATED);
    String studioId = JsonPath.read(created.getResponse().getContentAsString(), "$.id").toString();

    MvcTestResult tokenCreated =
        mvc.post()
            .uri("/api/v1/studios/" + studioId + "/api-tokens")
            .with(owner.token())
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"name\": \"CLI\", \"scopes\": [\"read\", \"write:pieces\"], \"expiresInDays\": 7}")
            .exchange();
    assertThat(tokenCreated).hasStatus(HttpStatus.CREATED);
    String pat =
        JsonPath.read(tokenCreated.getResponse().getContentAsString(), "$.secret").toString();

    assertThat(
            mvc.post()
                .uri("/api/v1/studios/" + studioId + "/pieces")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + pat)
                .cookie(new Cookie("unrelated_parent_cookie", "1"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"description\": \"Bearer bowl\", \"size\": {}}"))
        .hasStatus(HttpStatus.CREATED);
  }
}
