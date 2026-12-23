// content/lessons/index.ts: all 18 lessons in route order.
import { MODULE1 } from "./module1";
import { MODULE2 } from "./module2";
import { MODULE3 } from "./module3";

export const ALL_LESSONS = [...MODULE1, ...MODULE2, ...MODULE3];
export const lessonBySlug = (module: string, slug: string) => ALL_LESSONS.find((l) => l.module === module && l.slug === slug);
export const lessonById = (id: string) => ALL_LESSONS.find((l) => l.id === id);
