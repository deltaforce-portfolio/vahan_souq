// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from "vitest";
import { getListingFirstPage } from "@/lib/api/server-api";
import { resetDemoData } from "@/lib/mock/api";
import type { CarCard, Paginated } from "@/lib/types";
import { call } from "./mock-helpers";

vi.mock("server-only", () => ({}));

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  resetDemoData();
});

it("the /used-cars page the server renders matches what the browser then loads", async () => {
  const load = (query: string) => call<Paginated<CarCard>>("GET", `/public/vehicles?${query}`);
  const first = await getListingFirstPage(12);
  expect(first.cars).toEqual(await load("pageSize=12"));
  expect(first.certified).toBe((await load("certified=true&pageSize=1")).total);
  expect(first.featured).toBe((await load("featured=true&pageSize=1")).total);
});
