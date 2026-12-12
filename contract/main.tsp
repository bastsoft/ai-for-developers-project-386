import "@typespec/http";
import "@typespec/openapi";

using Http;
using OpenAPI;

@service(#{ title: "Call Calendar" })
@server("http://localhost:3000")
namespace Calendar;

/** A kind of meeting the owner offers, for example a 30 minute intro call. */
model EventType {
  /** Stable identifier of the event type. */
  id: string;

  /** Human-readable name shown to the guest, for example "Intro call". */
  title: string;

  /** What the meeting is about. */
  description: string;

  /** How long a booked slot lasts. */
  @minValue(5)
  @maxValue(240)
  durationMinutes: integer;
}

/** Query parameters of `GET /api/event-types`. */
model ListEventTypesParams {
  /** Maximum number of event types to return. Defaults to all of them. */
  @query
  @minValue(1)
  @maxValue(100)
  limit?: integer;
}

@route("/api/event-types")
interface EventTypes {
  /**
   * Lists the event types the owner offers.
   */
  @get
  @operationId("listEventTypes")
  list(...ListEventTypesParams): EventType[];
}
