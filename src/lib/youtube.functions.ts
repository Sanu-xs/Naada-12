import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { searchTracks } from "./youtube.server";

export const searchSongs = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ q: z.string().trim().max(100) }).parse(d))
  .handler(async ({ data }) => searchTracks(data.q, process.env["YOUTUBE_API_KEY"]));
