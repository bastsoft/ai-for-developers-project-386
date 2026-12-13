import "@typespec/http";
import "@typespec/openapi";

using Http;
using OpenAPI;

@service(#{ title: "Call Calendar" })
@server("http://localhost:3000")
namespace Calendar;

/** A kind of meeting the owner offers, for example a 30 minute introduction. */
model MeetingType {
  /** Stable identifier of the meeting type. */
  id: string;

  /** Human-readable name shown to the guest, for example "Intro meeting". */
  title: string;

  /** What the meeting is about. */
  description: string;

  /** How long a booked slot lasts. */
  @minValue(5)
  @maxValue(240)
  durationMinutes: integer;
}

/** Query parameters of `GET /api/meeting-types`. */
model ListMeetingTypesParams {
  /** Maximum number of meeting types to return. Defaults to all of them. */
  @query
  @minValue(1)
  @maxValue(100)
  limit?: integer;
}

@route("/api/meeting-types")
interface MeetingTypes {
  /**
   * Lists the meeting types the owner offers.
   */
  @get
  @operationId("listMeetingTypes")
  list(...ListMeetingTypesParams): MeetingType[];
}
