import { boolean, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { PaperAnswer, PaperFormat, PaperQuestion } from "@/lib/paper-types";

export const papers = pgTable(
  "papers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    subject: text("subject").notNull(),
    lesson: text("lesson").notNull(),
    grade: text("grade").notNull(),
    questionType: text("question_type").$type<PaperFormat>().notNull(),
    difficulty: text("difficulty").notNull(),
    language: text("language").notNull(),
    cognitiveFocus: text("cognitive_focus").notNull(),
    questionCount: integer("question_count").notNull(),
    totalMarks: integer("total_marks").notNull(),
    includeAnswerKey: boolean("include_answer_key").notNull().default(true),
    topicFocus: text("topic_focus").notNull().default(""),
    instructions: text("instructions").notNull().default(""),
    sourceFileName: text("source_file_name").notNull(),
    questions: jsonb("questions").$type<PaperQuestion[]>().notNull(),
    answerKey: jsonb("answer_key").$type<PaperAnswer[]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("papers_created_at_idx").on(table.createdAt)],
);
