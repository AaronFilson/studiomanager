package io.github.aaronfilson.studiomanager.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.jayway.jsonpath.JsonPath;
import io.github.aaronfilson.studiomanager.IntegrationTest;
import io.github.aaronfilson.studiomanager.RecordingEmailSender;
import io.github.aaronfilson.studiomanager.TestUser;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/**
 * A person switches their own account off and on again (ADR 28). While it is off they reach only
 * their own account, however they call; their studios keep them, marked as deactivated; and a
 * studio that others use is never left without an owner who can sign in.
 */
@IntegrationTest
class AccountDeactivationTests {

  private static final Duration WAIT = Duration.ofSeconds(10);
  private static final String DEACTIVATE = "/api/v1/me/deactivate";
  private static final String REACTIVATE = "/api/v1/me/reactivate";

  @Autowired MockMvcTester mvc;

  @Autowired RecordingEmailSender emails;

  private final TestUser olive = TestUser.named("Olive");
  private final TestUser sam = TestUser.named("Sam");
  private final TestUser mo = TestUser.named("Mo");
  private UUID studioId;

  @BeforeEach
  void studio() throws Exception {
    studioId = newStudio(olive, "Clay Club");
    join(sam, "STAFF");
    join(mo, "MEMBER");
  }

  @Test
  void aDeactivatedPersonReachesOnlyTheirOwnAccount() throws Exception {
    MvcTestResult deactivated = post(mo, DEACTIVATE);

    assertThat(deactivated).hasStatusOk();
    assertThat(deactivatedAt(deactivated)).isNotNull();
    // Their own account still answers, says it is off, and still lists their studios
    MvcTestResult me = mvc.get().uri("/api/v1/me").with(mo.token()).exchange();
    assertThat(me).hasStatusOk();
    assertThat(deactivatedAt(me)).isNotNull();
    assertThat(read(me, "$.memberships[0].studio.name")).isEqualTo("Clay Club");
    // Everything else is refused with its own code: inside a studio, and outside any
    assertRefusedAsDeactivated(mvc.get().uri(path("/pieces")).with(mo.token()).exchange());
    assertRefusedAsDeactivated(mvc.get().uri(path("")).with(mo.token()).exchange());
    assertRefusedAsDeactivated(
        post(
            mo,
            "/api/v1/studios",
            """
            {"name": "Another", "unitSystem": "US_CUSTOMARY", "timeZone": "America/Chicago", "country": "US"}
            """));
    assertRefusedAsDeactivated(mvc.get().uri("/api/v1/me/identities").with(mo.token()).exchange());
  }

  @Test
  void reactivatingRestoresEverythingAsItWas() throws Exception {
    assertThat(post(mo, DEACTIVATE)).hasStatusOk();

    MvcTestResult reactivated = post(mo, REACTIVATE);

    assertThat(reactivated).hasStatusOk();
    assertThat(deactivatedAt(reactivated)).isNull();
    assertThat(mvc.get().uri(path("/pieces")).with(mo.token())).hasStatusOk();
    assertThat(memberField(mo, "roleName")).isEqualTo("Member");
    assertThat(memberField(mo, "deactivated")).isEqualTo("false");
  }

  @Test
  void deactivatingAgainKeepsTheFirstTime() throws Exception {
    String first = deactivatedAt(post(mo, DEACTIVATE));

    MvcTestResult again = post(mo, DEACTIVATE);

    assertThat(again).hasStatusOk();
    assertThat(deactivatedAt(again)).isEqualTo(first);
    // And reactivating an account that is already on changes nothing
    assertThat(post(sam, REACTIVATE)).hasStatusOk();
    assertThat(mvc.get().uri(path("/kilns")).with(sam.token())).hasStatusOk();
  }

  @Test
  void aTokenStopsWithItsPersonAndWorksAgainWhenTheyComeBack() throws Exception {
    String secret = apiToken(sam);
    assertThat(withToken(secret, "GET", path("/kilns"))).hasStatusOk();

    assertThat(post(sam, DEACTIVATE)).hasStatusOk();

    assertRefusedAsDeactivated(withToken(secret, "GET", path("/kilns")));
    assertThat(post(sam, REACTIVATE)).hasStatusOk();
    assertThat(withToken(secret, "GET", path("/kilns"))).hasStatusOk();
  }

  @Test
  void aTokenCantSwitchItsPersonOff() throws Exception {
    String secret = apiToken(sam);

    assertThat(withToken(secret, "POST", DEACTIVATE)).hasStatus(HttpStatus.FORBIDDEN);

    assertThat(deactivatedAt(mvc.get().uri("/api/v1/me").with(sam.token()).exchange())).isNull();
  }

  @Test
  void theOnlyOwnerOfAStudioOthersUseCantDeactivate() throws Exception {
    MvcTestResult refused = post(olive, DEACTIVATE);

    assertThat(refused).hasStatus(HttpStatus.CONFLICT);
    assertThat(read(refused, "$.detail"))
        .contains("only owner of Clay Club")
        .contains("Make someone else an owner first");
    assertThat(mvc.get().uri(path("")).with(olive.token())).hasStatusOk();
  }

  @Test
  void anOwnerDeactivatesOnceAnotherOwnerCanSignIn() throws Exception {
    assertThat(mvc.put().uri(path("/members/" + accountOf(sam) + "/owner")).with(olive.token()))
        .hasStatus(HttpStatus.NO_CONTENT);

    assertThat(post(olive, DEACTIVATE)).hasStatusOk();

    // Olive is still an owner on paper, but can't sign in, so Sam is now the one who can't leave
    MvcTestResult refused = post(sam, DEACTIVATE);
    assertThat(refused).hasStatus(HttpStatus.CONFLICT);
    assertThat(read(refused, "$.detail")).contains("only owner of Clay Club");
  }

  @Test
  void anOwnerCantStepDownAndLeaveOnlyDeactivatedOwners() throws Exception {
    String samOwnership = path("/members/" + accountOf(sam) + "/owner");
    assertThat(mvc.put().uri(samOwnership).with(olive.token())).hasStatus(HttpStatus.NO_CONTENT);
    assertThat(post(olive, DEACTIVATE)).hasStatusOk();

    // Two owners on paper, but only Sam can sign in
    MvcTestResult refused = mvc.delete().uri(samOwnership).with(sam.token()).exchange();

    assertThat(refused).hasStatus(HttpStatus.CONFLICT);
    assertThat(read(refused, "$.detail")).contains("has deactivated their account");
    // Once Olive is back, Sam may step down
    assertThat(post(olive, REACTIVATE)).hasStatusOk();
    assertThat(mvc.delete().uri(samOwnership).with(sam.token())).hasStatus(HttpStatus.NO_CONTENT);
  }

  @Test
  void someoneAloneInTheirStudioMayDeactivate() throws Exception {
    TestUser solo = TestUser.named("Solo");
    newStudio(solo, "Solo Studio");

    assertThat(post(solo, DEACTIVATE)).hasStatusOk();
  }

  @Test
  void aStudioSeesWhoIsDeactivated() throws Exception {
    assertThat(post(mo, DEACTIVATE)).hasStatusOk();

    assertThat(memberField(mo, "deactivated")).isEqualTo("true");
    // Still a member, with the role they had
    assertThat(memberField(mo, "roleName")).isEqualTo("Member");
    assertThat(memberField(sam, "deactivated")).isEqualTo("false");
  }

  @Test
  void noticesWaitInTheInboxInsteadOfBeingEmailed() throws Exception {
    assertThat(post(mo, DEACTIVATE)).hasStatusOk();

    assertThat(
            post(
                olive,
                path("/notices"),
                """
                {"title": "Closed Monday", "body": "The studio is closed for kiln repairs."}
                """))
        .hasStatusOk();

    await().atMost(WAIT).until(() -> !emails.sentTo(sam.email()).isEmpty());
    await()
        .during(Duration.ofMillis(500))
        .atMost(WAIT)
        .until(() -> emails.sentTo(mo.email()).isEmpty());
    // It was kept for them all the same
    assertThat(post(mo, REACTIVATE)).hasStatusOk();
    assertThat(mvc.get().uri(path("/notifications")).with(mo.token()))
        .hasStatusOk()
        .bodyJson()
        .extractingPath("$.items[0].title")
        .isEqualTo("Closed Monday");
  }

  private static void assertRefusedAsDeactivated(MvcTestResult result) throws Exception {
    assertThat(result).hasStatus(HttpStatus.FORBIDDEN);
    assertThat(read(result, "$.code")).isEqualTo("account-deactivated");
  }

  /** The account's {@code deactivatedAt} in a {@code Me} answer, or null when it is absent. */
  private static String deactivatedAt(MvcTestResult me) throws Exception {
    Map<String, Object> account = JsonPath.read(me.getResponse().getContentAsString(), "$.account");
    return (String) account.get("deactivatedAt");
  }

  /** One field of {@code who}'s row in the studio's member list, as the owner sees it. */
  private String memberField(TestUser who, String field) throws Exception {
    String members =
        mvc.get()
            .uri(path("/members"))
            .with(olive.token())
            .exchange()
            .getResponse()
            .getContentAsString();
    List<Object> found =
        JsonPath.read(members, "$[?(@.accountId == '" + accountOf(who) + "')]." + field);
    assertThat(found).as("%s of %s in the member list", field, who.name()).hasSize(1);
    return found.getFirst().toString();
  }

  private String apiToken(TestUser who) throws Exception {
    return read(
        post(who, path("/api-tokens"), "{\"name\": \"Script\", \"scopes\": [\"read\"]}"),
        "$.secret");
  }

  private MvcTestResult withToken(String secret, String method, String uri) {
    return mvc.method(org.springframework.http.HttpMethod.valueOf(method))
        .uri(uri)
        .header(HttpHeaders.AUTHORIZATION, "Bearer " + secret)
        .exchange();
  }

  private UUID newStudio(TestUser owner, String name) throws Exception {
    return UUID.fromString(
        read(
            post(
                owner,
                "/api/v1/studios",
                """
                {"name": "%s", "unitSystem": "US_CUSTOMARY", "timeZone": "America/Chicago", "country": "US"}
                """
                    .formatted(name)),
            "$.id"));
  }

  private void join(TestUser who, String role) throws Exception {
    String code =
        read(post(olive, path("/invites"), "{\"role\": \"%s\"}".formatted(role)), "$.code");
    assertThat(mvc.post().uri("/api/v1/invites/{code}/accept", code).with(who.token()))
        .hasStatusOk();
  }

  private UUID accountOf(TestUser user) throws Exception {
    return UUID.fromString(
        read(mvc.get().uri("/api/v1/me").with(user.token()).exchange(), "$.account.id"));
  }

  private MvcTestResult post(TestUser user, String uri) {
    return mvc.post().uri(uri).with(user.token()).exchange();
  }

  private MvcTestResult post(TestUser user, String uri, String json) {
    return mvc.post()
        .uri(uri)
        .with(user.token())
        .contentType(MediaType.APPLICATION_JSON)
        .content(json)
        .exchange();
  }

  private String path(String suffix) {
    return "/api/v1/studios/" + studioId + suffix;
  }

  private static String read(MvcTestResult result, String jsonPath) throws Exception {
    return JsonPath.read(result.getResponse().getContentAsString(), jsonPath).toString();
  }
}
